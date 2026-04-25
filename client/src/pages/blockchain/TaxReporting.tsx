import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  FileText,
  Plus,
  CheckCircle,
  Calendar,
  Loader2,
  AlertCircle,
  DollarSign,
  Users,
  Download,
  Send,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { formatCurrencyDollars } from "@/lib/adminUtils";
import { format, formatDistanceToNow } from "date-fns";

interface TaxReport {
  id: string;
  reportType: "CARF" | "DAC8" | "1099-DA" | "8949" | "custom";
  taxYear: number;
  jurisdiction: string;
  status: "draft" | "generating" | "ready" | "submitted" | "accepted" | "rejected";
  submissionDeadline: string;
  submittedDate: string | null;
  totalUsers: number;
  totalProceeds: number;
  orgId: string;
}

interface TaxUserRecord {
  id: string;
  reportId: string;
  userIdentifier: string;
  country: string;
  totalProceeds: number;
  totalGains: number;
  totalLosses: number;
  costBasisMethod: "FIFO" | "LIFO" | "HIFO" | "specific_id" | "average";
  transactionCount: number;
}

const reportSchema = z.object({
  reportType: z.enum(["CARF", "DAC8", "1099-DA", "8949", "custom"]),
  taxYear: z.string().min(1, "Tax year is required"),
  jurisdiction: z.string().min(1, "Jurisdiction is required"),
});

type ReportFormData = z.infer<typeof reportSchema>;

function getReportStatusBadge(status: TaxReport["status"]) {
  switch (status) {
    case "draft":
      return (
        <Badge
          variant="outline"
          className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
        >
          {" "}
          <FileText className="h-3 w-3 mr-1" /> Draft
        </Badge>
      );
    case "generating":
      return (
        <Badge
          variant="outline"
          className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
        >
          {" "}
          <Loader2 className="h-3 w-3 mr-1 animate-spin" /> Generating
        </Badge>
      );
    case "ready":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Ready
        </Badge>
      );
    case "submitted":
      return (
        <Badge
          variant="outline"
          className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-0"
        >
          {" "}
          <Send className="h-3 w-3 mr-1" /> Submitted
        </Badge>
      );
    case "accepted":
      return (
        <Badge
          variant="outline"
          className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0"
        >
          {" "}
          <CheckCircle className="h-3 w-3 mr-1" /> Accepted
        </Badge>
      );
    case "rejected":
      return (
        <Badge variant="destructive">
          {" "}
          <AlertCircle className="h-3 w-3 mr-1" /> Rejected
        </Badge>
      );
  }
}

function getReportTypeBadge(type: TaxReport["reportType"]) {
  const styles: Record<string, string> = {
    CARF: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    DAC8: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    "1099-DA": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    "8949": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    custom: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  };
  return (
    <Badge variant="outline" className={`${styles[type]} border-0`}>
      {" "}
      {type}
    </Badge>
  );
}

function getCostBasisBadge(method: TaxUserRecord["costBasisMethod"]) {
  const labels: Record<string, string> = {
    FIFO: "FIFO",
    LIFO: "LIFO",
    HIFO: "HIFO",
    specific_id: "Specific ID",
    average: "Average",
  };
  return (
    <Badge variant="outline" className="text-xs">
      {" "}
      {labels[method]}
    </Badge>
  );
}

const JURISDICTIONS = [
  { code: "US", name: "United States" },
  { code: "EU", name: "European Union" },
  { code: "UK", name: "United Kingdom" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "CH", name: "Switzerland" },
  { code: "SG", name: "Singapore" },
  { code: "JP", name: "Japan" },
  { code: "AU", name: "Australia" },
  { code: "CA", name: "Canada" },
  { code: "NG", name: "Nigeria" },
  { code: "KE", name: "Kenya" },
  { code: "ZA", name: "South Africa" },
  { code: "GH", name: "Ghana" },
];

const CURRENT_YEAR = new Date().getFullYear();
const TAX_YEARS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2, CURRENT_YEAR - 3];

export default function TaxReporting() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  const {
    data: reportsData,
    isLoading: reportsLoading,
    isError: isErrorReports,
  } = useQuery<{ reports: TaxReport[]; total: number }>({
    queryKey: ["/api/tax/reports"],
  });

  const {
    data: userRecordsData,
    isLoading: recordsLoading,
    isError: isErrorRecords,
  } = useQuery<{ records: TaxUserRecord[]; total: number }>({
    queryKey: ["/api/tax/user-records"],
  });

  const form = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      reportType: "CARF",
      taxYear: "",
      jurisdiction: "",
    },
  });

  const generateReportMutation = useMutation({
    mutationFn: async (data: ReportFormData) => {
      const response = await apiRequest("POST", "/api/tax/reports", {
        ...data,
        taxYear: parseInt(data.taxYear, 10),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tax/reports"] });
      toast({
        title: "Report Generation Started",
        description: "Tax report is being generated.",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Failed to Generate Report",
        description: "Could not start report generation",
        variant: "destructive",
      });
    },
  });

  const downloadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/tax/reports/${id}`, {
        status: "ready",
        lastDownloadedAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tax/reports"] });
      toast({ title: "Report Downloaded", description: "CSV file has been downloaded." });
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/tax/reports/${id}`, {
        status: "submitted",
        submittedDate: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tax/reports"] });
      toast({ title: "Report Submitted", description: "Tax report submitted to the authority." });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Could not submit the report.",
        variant: "destructive",
      });
    },
  });

  const reports = reportsData?.reports || [];
  const userRecords = userRecordsData?.records || [];

  const totalReports = reports.length;
  const totalUsersReported = reports.reduce((sum, r) => sum + r.totalUsers, 0);
  const totalProceeds = reports.reduce((sum, r) => sum + r.totalProceeds, 0);

  const upcomingDeadlines = reports
    .filter((r) => r.status !== "submitted" && r.status !== "accepted")
    .map((r) => ({ ...r, deadline: new Date(r.submissionDeadline) }))
    .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
    .slice(0, 5);

  const onSubmit = (data: ReportFormData) => {
    generateReportMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      {" "}
      <div
        className="flex flex-wrap items-start justify-between gap-4"
        data-testid="header-tax-reporting"
      >
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-semibold" data-testid="title-tax-reporting">
            {" "}
            Crypto Tax Reporting Engine
          </h1>{" "}
          <p className="text-muted-foreground mt-1" data-testid="description-tax-reporting">
            Generate CARF/DAC8 compliant tax reports
          </p>{" "}
        </div>{" "}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          {" "}
          <DialogTrigger asChild>
            <Button data-testid="button-generate-report">
              {" "}
              <Plus className="h-4 w-4 mr-2" /> Generate Report
            </Button>
          </DialogTrigger>{" "}
          <DialogContent>
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>Generate Tax Report</DialogTitle>{" "}
              <DialogDescription>
                {" "}
                Create a new tax report for regulatory submission
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            <Form {...form}>
              {" "}
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {" "}
                <FormField
                  control={form.control}
                  name="reportType"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Report Type</FormLabel>{" "}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-report-type">
                            {" "}
                            <SelectValue placeholder="Select type" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="CARF">
                            CARF (Crypto-Asset Reporting Framework)
                          </SelectItem>{" "}
                          <SelectItem value="DAC8">DAC8 (EU Directive)</SelectItem>{" "}
                          <SelectItem value="1099-DA">1099-DA (US Digital Assets)</SelectItem>{" "}
                          <SelectItem value="8949">Form 8949 (US Capital Gains)</SelectItem>{" "}
                          <SelectItem value="custom">Custom Report</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="taxYear"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Tax Year</FormLabel>{" "}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-tax-year">
                            {" "}
                            <SelectValue placeholder="Select year" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {TAX_YEARS.map((year) => (
                            <SelectItem key={year} value={year.toString()}>
                              {" "}
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="jurisdiction"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Jurisdiction</FormLabel>{" "}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger data-testid="select-jurisdiction">
                            {" "}
                            <SelectValue placeholder="Select jurisdiction" />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          {JURISDICTIONS.map((j) => (
                            <SelectItem key={j.code} value={j.code}>
                              {" "}
                              {j.code} - {j.name}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={generateReportMutation.isPending}
                  data-testid="button-submit-report"
                >
                  {" "}
                  {generateReportMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Generate Report
                </Button>{" "}
              </form>{" "}
            </Form>{" "}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="stat-reports-generated">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Reports Generated</CardTitle>{" "}
            <FileText className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="value-reports-generated">
              {" "}
              {totalReports}
            </div>{" "}
            <p className="text-xs text-muted-foreground">All time</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-users-reported">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Users Reported</CardTitle>{" "}
            <Users className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="value-users-reported">
              {" "}
              {totalUsersReported.toLocaleString()}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Across all reports</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-total-proceeds">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total Proceeds</CardTitle>{" "}
            <DollarSign className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="value-total-proceeds">
              {" "}
              {formatCurrencyDollars(totalProceeds)}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Reported volume</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-upcoming-deadlines">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Upcoming Deadlines</CardTitle>{" "}
            <Calendar className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div
              className="text-2xl font-bold text-orange-600 dark:text-orange-400"
              data-testid="value-upcoming-deadlines"
            >
              {" "}
              {upcomingDeadlines.length}
            </div>{" "}
            <p className="text-xs text-muted-foreground">Pending submissions</p>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <div className="grid gap-6 lg:grid-cols-3">
        {" "}
        <div className="lg:col-span-2">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5" /> Tax Reports
              </CardTitle>{" "}
              <CardDescription>
                Generated tax reports for regulatory compliance
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {reportsLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : reports.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <FileText className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No reports generated</p>{" "}
                  <p className="text-xs mt-1">Generate a report to begin tax compliance</p>{" "}
                </div>
              ) : (
                <div className="space-y-4">
                  {" "}
                  {reports.map((report) => (
                    <div
                      key={report.id}
                      className="p-4 rounded-md border bg-card/50"
                      data-testid={`card-report-${report.id}`}
                    >
                      {" "}
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                        {" "}
                        <div className="flex items-center gap-3">
                          {" "}
                          {getReportTypeBadge(report.reportType)}
                          <span className="font-medium">Tax Year {report.taxYear}</span>{" "}
                          <Badge variant="secondary">{report.jurisdiction}</Badge>{" "}
                        </div>{" "}
                        {getReportStatusBadge(report.status)}
                      </div>{" "}
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        {" "}
                        <div>
                          {" "}
                          <p className="text-muted-foreground text-xs">Users</p>{" "}
                          <p className="font-medium">{report.totalUsers.toLocaleString()}</p>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <p className="text-muted-foreground text-xs">Total Proceeds</p>{" "}
                          <p className="font-medium">
                            {formatCurrencyDollars(report.totalProceeds)}
                          </p>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <p className="text-muted-foreground text-xs">Deadline</p>{" "}
                          <p className="font-medium text-orange-600 dark:text-orange-400">
                            {" "}
                            {format(new Date(report.submissionDeadline), "MMM d, yyyy")}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      {report.status === "ready" && (
                        <div className="flex gap-2 mt-3 pt-3 border-t">
                          {" "}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const csvRows = [
                                [
                                  "Report Type",
                                  "Tax Year",
                                  "Jurisdiction",
                                  "Status",
                                  "Total Users",
                                  "Total Proceeds",
                                  "Submission Deadline",
                                ],
                                [
                                  report.reportType,
                                  String(report.taxYear),
                                  report.jurisdiction,
                                  report.status,
                                  String(report.totalUsers),
                                  String(report.totalProceeds),
                                  report.submissionDeadline,
                                ],
                              ];
                              const csvContent = csvRows.map((r) => r.join(",")).join("\n");
                              const blob = new Blob([csvContent], { type: "text/csv" });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement("a");
                              link.href = url;
                              link.download = `${report.reportType}_${report.taxYear}_${report.jurisdiction}.csv`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                              downloadMutation.mutate(report.id);
                            }}
                            data-testid={`button-download-${report.id}`}
                          >
                            {" "}
                            <Download className="h-4 w-4 mr-2" /> Download
                          </Button>{" "}
                          <Button
                            size="sm"
                            disabled={submitMutation.isPending}
                            onClick={() => submitMutation.mutate(report.id)}
                            data-testid={`button-submit-${report.id}`}
                          >
                            {" "}
                            <Send className="h-4 w-4 mr-2" />{" "}
                            {submitMutation.isPending ? "Submitting..." : "Submit"}
                          </Button>{" "}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="space-y-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Calendar className="h-5 w-5" /> Deadline Tracker
              </CardTitle>{" "}
              <CardDescription>Upcoming submission deadlines</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {upcomingDeadlines.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  {" "}
                  <Calendar className="h-8 w-8 mb-2 opacity-40" />{" "}
                  <p className="text-xs">No upcoming deadlines</p>{" "}
                </div>
              ) : (
                <div className="space-y-3">
                  {" "}
                  {upcomingDeadlines.map((report) => (
                    <div
                      key={report.id}
                      className="flex items-center justify-between p-3 rounded-md border"
                      data-testid={`deadline-${report.id}`}
                    >
                      {" "}
                      <div>
                        {" "}
                        <div className="flex items-center gap-2">
                          {" "}
                          {getReportTypeBadge(report.reportType)}
                          <span className="text-sm font-medium">{report.taxYear}</span>{" "}
                        </div>{" "}
                        <p className="text-xs text-muted-foreground mt-1">
                          {report.jurisdiction}
                        </p>{" "}
                      </div>{" "}
                      <div className="text-right">
                        {" "}
                        <p className="text-sm font-medium text-orange-600 dark:text-orange-400">
                          {" "}
                          {format(report.deadline, "MMM d")}
                        </p>{" "}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          {formatDistanceToNow(report.deadline, { addSuffix: true })}
                        </p>{" "}
                      </div>{" "}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-sm font-medium">Supported Frameworks</CardTitle>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="space-y-3">
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">CARF</span>{" "}
                  <Badge
                    variant="outline"
                    className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0 text-xs"
                  >
                    {" "}
                    OECD
                  </Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">DAC8</span>{" "}
                  <Badge
                    variant="outline"
                    className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 border-0 text-xs"
                  >
                    {" "}
                    EU
                  </Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">1099-DA</span>{" "}
                  <Badge
                    variant="outline"
                    className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs"
                  >
                    {" "}
                    US IRS
                  </Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <span className="text-sm">Form 8949</span>{" "}
                  <Badge
                    variant="outline"
                    className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-0 text-xs"
                  >
                    {" "}
                    US IRS
                  </Badge>{" "}
                </div>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="flex items-center gap-2">
            {" "}
            <Users className="h-5 w-5" /> User Records
          </CardTitle>{" "}
          <CardDescription>Individual user tax records across reports</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {recordsLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : userRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              {" "}
              <Users className="h-12 w-12 mb-3 opacity-40" />{" "}
              <p className="text-sm font-medium">No user records</p>{" "}
              <p className="text-xs mt-1">Records will appear once reports are generated</p>{" "}
            </div>
          ) : (
            <div className="overflow-x-auto">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>User ID</TableHead> <TableHead>Country</TableHead>{" "}
                    <TableHead>Total Proceeds</TableHead> <TableHead>Gains</TableHead>{" "}
                    <TableHead>Losses</TableHead> <TableHead>Cost Basis</TableHead>{" "}
                    <TableHead>Transactions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {userRecords.map((record) => (
                    <TableRow key={record.id} data-testid={`row-record-${record.id}`}>
                      {" "}
                      <TableCell className="font-mono text-sm">
                        {record.userIdentifier}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <Badge variant="secondary">{record.country}</Badge>{" "}
                      </TableCell>{" "}
                      <TableCell>{formatCurrencyDollars(record.totalProceeds)}</TableCell>{" "}
                      <TableCell>
                        {" "}
                        <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                          {" "}
                          <TrendingUp className="h-3 w-3" />{" "}
                          {formatCurrencyDollars(record.totalGains)}
                        </span>{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                          {" "}
                          <TrendingDown className="h-3 w-3" />{" "}
                          {formatCurrencyDollars(record.totalLosses)}
                        </span>{" "}
                      </TableCell>{" "}
                      <TableCell>{getCostBasisBadge(record.costBasisMethod)}</TableCell>{" "}
                      <TableCell>{record.transactionCount.toLocaleString()}</TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
