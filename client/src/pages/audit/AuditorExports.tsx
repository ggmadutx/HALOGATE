import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { format } from "date-fns";
import {
  Building2,
  Download,
  FileCheck,
  CalendarIcon,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FileSpreadsheet,
  Shield,
  ChevronRight,
  Loader2,
  Plus,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AuditorTemplate {
  id: string;
  name: string;
  fullName: string;
  primaryFormat: string;
  supportedFormats: string[];
  description: string;
  sectionCount: number;
  requiredSections: number;
  colorScheme?: { primary: string; secondary: string };
  sections?: TemplateSection[];
}

interface TemplateSection {
  id: string;
  name: string;
  required: boolean;
  order: number;
  format: string;
  description: string;
}

interface ExportJob {
  id: string;
  auditorId: string;
  frameworkId: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  createdAt: string;
  completedAt?: string;
  downloadUrl?: string;
  error?: string;
  sections: { name: string; status: string; fileCount: number }[];
}

interface AuditorExportJob {
  id: number;
  orgProfileId: string;
  jobId: string;
  exportType: string;
  status: string;
  format: string;
  includedModules: string[] | null;
  fileUrl: string | null;
  fileSize: number | null;
  generatedAt: string | null;
  expiresAt: string | null;
  requestedBy: string | null;
  createdAt: string;
}

const FRAMEWORKS = [
  { id: "soc2", name: "SOC 2", description: "Service Organization Control 2" },
  { id: "iso27001", name: "ISO 27001", description: "Information Security Management" },
  { id: "gdpr", name: "GDPR", description: "General Data Protection Regulation" },
  { id: "mica", name: "MiCA", description: "Markets in Crypto-Assets Regulation" },
  { id: "hipaa", name: "HIPAA", description: "Health Insurance Portability" },
  { id: "pci-dss", name: "PCI DSS", description: "Payment Card Industry Security" },
];

const FIRM_LOGOS: Record<string, { bg: string; text: string }> = {
  deloitte: { bg: "bg-[#86BC25]", text: "text-white" },
  pwc: { bg: "bg-[#E85D04]", text: "text-white" },
  ey: { bg: "bg-[#FFE600]", text: "text-black" },
  kpmg: { bg: "bg-[#00338D]", text: "text-white" },
};

const EXPORT_TYPES = [
  { value: "full_package", label: "Full Package" },
  { value: "soa_only", label: "SoA Only" },
  { value: "evidence_bundle", label: "Evidence Bundle" },
  { value: "finding_report", label: "Finding Report" },
  { value: "executive_summary", label: "Executive Summary" },
];

const EXPORT_FORMATS = [
  { value: "pdf", label: "PDF" },
  { value: "xlsx", label: "XLSX" },
  { value: "zip", label: "ZIP" },
];

const INCLUDED_MODULES = [
  { value: "soa", label: "SoA" },
  { value: "evidence_snapshots", label: "Evidence Snapshots" },
  { value: "control_tests", label: "Control Tests" },
  { value: "capa", label: "CAPA" },
  { value: "risk_treatment", label: "Risk Treatment" },
  { value: "asset_register", label: "Asset Register" },
  { value: "management_review", label: "Management Review" },
  { value: "internal_audit_plans", label: "Internal Audit Plans" },
];

function FirmLogo({ firmId, size = "md" }: { firmId: string; size?: "sm" | "md" | "lg" }) {
  const colors = FIRM_LOGOS[firmId] || { bg: "bg-primary", text: "text-primary-foreground" };
  const sizeClasses = {
    sm: "w-10 h-10 text-xs",
    md: "w-16 h-16 text-sm",
    lg: "w-24 h-24 text-base",
  };

  return (
    <div
      className={cn(
        "rounded-md flex items-center justify-center font-bold",
        colors.bg,
        colors.text,
        sizeClasses[size],
      )}
      data-testid={`logo-firm-${firmId}`}
    >
      {" "}
      {firmId.toUpperCase().slice(0, 4)}
    </div>
  );
}

function AuditorCard({
  template,
  isSelected,
  onSelect,
}: {
  template: AuditorTemplate;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover-elevate",
        isSelected && "ring-2 ring-primary",
      )}
      onClick={onSelect}
      data-testid={`card-auditor-${template.id}`}
    >
      {" "}
      <CardHeader className="flex flex-row items-start gap-4">
        {" "}
        <FirmLogo firmId={template.id} />{" "}
        <div className="flex-1 min-w-0">
          {" "}
          <CardTitle className="text-lg flex items-center gap-2">
            {" "}
            {template.name}
            {isSelected && <CheckCircle2 className="h-4 w-4 text-primary" />}
          </CardTitle>{" "}
          <CardDescription className="text-xs line-clamp-1">
            {" "}
            {template.fullName}
          </CardDescription>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent>
        {" "}
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {" "}
          {template.description}
        </p>{" "}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {" "}
          <div className="flex items-center gap-1">
            {" "}
            <FileSpreadsheet className="h-3.5 w-3.5" />{" "}
            <span>{template.sectionCount} sections</span>{" "}
          </div>{" "}
          <div className="flex items-center gap-1">
            {" "}
            <Shield className="h-3.5 w-3.5" />{" "}
            <span>{template.requiredSections} required</span>{" "}
          </div>{" "}
        </div>{" "}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {" "}
          {template.supportedFormats.map((fmt) => (
            <Badge key={fmt} variant="secondary" className="text-xs">
              {" "}
              {fmt.toUpperCase()}
            </Badge>
          ))}
        </div>{" "}
      </CardContent>{" "}
    </Card>
  );
}

function ExportJobCard({ job, onRefresh }: { job: ExportJob; onRefresh: () => void }) {
  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/20 text-yellow-600",
    processing: "bg-blue-500/20 text-blue-600",
    completed: "bg-green-500/20 text-green-600",
    failed: "bg-red-500/20 text-red-600",
  };

  const statusIcons: Record<string, React.ReactNode> = {
    pending: <Clock className="h-4 w-4" />,
    processing: <Loader2 className="h-4 w-4 animate-spin" />,
    completed: <CheckCircle2 className="h-4 w-4" />,
    failed: <AlertCircle className="h-4 w-4" />,
  };

  const handleDownload = () => {
    if (job.downloadUrl) {
      window.open(job.downloadUrl, "_blank");
    }
  };

  return (
    <Card data-testid={`card-job-${job.id}`}>
      {" "}
      <CardHeader className="pb-2">
        {" "}
        <div className="flex items-center justify-between gap-4">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <FirmLogo firmId={job.auditorId} size="sm" />{" "}
            <div>
              {" "}
              <CardTitle className="text-base">{job.auditorId.toUpperCase()}</CardTitle>{" "}
              <CardDescription className="text-xs">
                {" "}
                {FRAMEWORKS.find((f) => f.id === job.frameworkId)?.name || job.frameworkId}
              </CardDescription>{" "}
            </div>{" "}
          </div>{" "}
          <Badge className={cn("gap-1", statusColors[job.status])}>
            {" "}
            {statusIcons[job.status]}
            {job.status}
          </Badge>{" "}
        </div>{" "}
      </CardHeader>{" "}
      <CardContent className="pb-2">
        {" "}
        {job.status === "processing" && (
          <div className="space-y-2">
            {" "}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              {" "}
              <span>Generating package...</span> <span>{job.progress}%</span>{" "}
            </div>{" "}
            <Progress value={job.progress} className="h-1.5" />{" "}
          </div>
        )}
        {job.error && <div className="text-sm text-destructive mt-2">{job.error}</div>}
        <div className="text-xs text-muted-foreground mt-2">
          {" "}
          Created: {format(new Date(job.createdAt), "PPp")}
        </div>{" "}
      </CardContent>{" "}
      <CardFooter className="pt-2 gap-2">
        {" "}
        {job.status === "completed" && (
          <Button size="sm" onClick={handleDownload} data-testid={`button-download-${job.id}`}>
            {" "}
            <Download className="h-4 w-4 mr-2" /> Download
          </Button>
        )}
        {(job.status === "pending" || job.status === "processing") && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRefresh}
            data-testid={`button-refresh-${job.id}`}
          >
            {" "}
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh Status
          </Button>
        )}
      </CardFooter>{" "}
    </Card>
  );
}

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "queued":
      return "secondary";
    case "generating":
      return "default";
    case "completed":
      return "default";
    case "failed":
      return "destructive";
    default:
      return "secondary";
  }
}

function getStatusBadgeClasses(status: string) {
  switch (status) {
    case "queued":
      return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
    case "generating":
      return "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400";
    case "completed":
      return "bg-green-500/20 text-green-600 dark:text-green-400";
    case "failed":
      return "bg-red-500/20 text-red-600 dark:text-red-400";
    default:
      return "bg-gray-500/20 text-gray-600 dark:text-gray-400";
  }
}

function formatFileSize(bytes: number | null) {
  if (!bytes) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatExportType(type: string) {
  return EXPORT_TYPES.find((t) => t.value === type)?.label || type.replace(/_/g, " ");
}

function AuditorExportsInner({ showHeader = true }: { showHeader?: boolean }) {
  const { toast } = useToast();
  const [selectedFirm, setSelectedFirm] = useState<string | null>(null);
  const [selectedFramework, setSelectedFramework] = useState<string>("soc2");
  const [startDate, setStartDate] = useState<Date | undefined>(
    new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
  );
  const [endDate, setEndDate] = useState<Date | undefined>(new Date());
  const [activeTab, setActiveTab] = useState("firms");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newExportType, setNewExportType] = useState("full_package");
  const [newFormat, setNewFormat] = useState("pdf");
  const [newModules, setNewModules] = useState<string[]>([
    "soa",
    "evidence_snapshots",
    "control_tests",
    "capa",
    "risk_treatment",
    "asset_register",
  ]);
  const [seeded, setSeeded] = useState(false);

  const {
    data: templatesData,
    isLoading: templatesLoading,
    isError: isErrorTemplates,
  } = useQuery<{
    success: boolean;
    templates: AuditorTemplate[];
  }>({
    queryKey: ["/api/auditor-exports/templates"],
  });

  const { data: selectedTemplateData } = useQuery<{
    success: boolean;
    template: AuditorTemplate;
  }>({
    queryKey: ["/api/auditor-exports/templates", selectedFirm],
    enabled: !!selectedFirm,
  });

  const {
    data: exportJobsData,
    isLoading: exportJobsLoading,
    isError: isErrorExportJobs,
  } = useQuery<AuditorExportJob[]>({
    queryKey: ["/api/auditor-export-jobs"],
  });

  const exportJobs = exportJobsData || [];

  useEffect(() => {
    if (!exportJobsLoading && exportJobs.length === 0 && !seeded) {
      setSeeded(true);
      apiRequest("POST", "/api/phase2/seed")
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ["/api/auditor-export-jobs"] });
        })
        .catch(() => {});
    }
  }, [exportJobsLoading, exportJobs.length, seeded]);

  const generateMutation = useMutation({
    mutationFn: async (data: {
      auditorId: string;
      frameworkId: string;
      startDate: string;
      endDate: string;
    }) => {
      const response = await apiRequest("POST", "/api/auditor-exports/package", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Export Started",
        description: `Package generation initiated. Job ID:${data.jobId}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auditor-exports"] });
      setActiveTab("downloads");
    },
    onError: (error: Error) => {
      toast({
        title: "Export Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createExportJobMutation = useMutation({
    mutationFn: async (data: { exportType: string; format: string; includedModules: string[] }) => {
      const response = await apiRequest("POST", "/api/auditor-export-jobs", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Export Job Created",
        description: "Your export job has been queued and will",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auditor-export-jobs"] });
      setCreateDialogOpen(false);
      setNewExportType("full_package");
      setNewFormat("pdf");
      setNewModules([
        "soa",
        "evidence_snapshots",
        "control_tests",
        "capa",
        "risk_treatment",
        "asset_register",
      ]);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Create Export Job",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCreateExportJob = () => {
    createExportJobMutation.mutate({
      exportType: newExportType,
      format: newFormat,
      includedModules: newModules,
    });
  };

  const handleRetryJob = (job: AuditorExportJob) => {
    createExportJobMutation.mutate({
      exportType: job.exportType,
      format: job.format || "pdf",
      includedModules: (job.includedModules as string[]) || [],
    });
  };

  const handleDownloadJob = (job: AuditorExportJob) => {
    toast({
      title: "Download Started",
      description: `Downloading${job.jobId}(${formatFileSize(job.fileSize)})`,
    });
  };

  const toggleModule = (moduleValue: string) => {
    setNewModules((prev) =>
      prev.includes(moduleValue) ? prev.filter((m) => m !== moduleValue) : [...prev, moduleValue],
    );
  };

  const handleGenerate = () => {
    if (!selectedFirm || !startDate || !endDate) {
      toast({
        title: "Missing Information",
        description: "Please select an auditor firm and date range.",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate({
      auditorId: selectedFirm,
      frameworkId: selectedFramework,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    });
  };

  const templates = templatesData?.templates || [];
  const selectedTemplate = selectedTemplateData?.template;

  return (
    <div className={showHeader ? "container max-w-7xl py-6 space-y-6" : "space-y-6"}>
      {" "}
      {showHeader && (
        <div className="flex flex-col gap-2">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
            <Building2 className="h-8 w-8 text-primary" />{" "}
            <div>
              {" "}
              <h1 className="text-2xl font-bold">Big 4 Auditor Exports</h1>{" "}
              <p className="text-muted-foreground text-sm">
                Generate compliance evidence packages formatted
              </p>{" "}
            </div>{" "}
          </div>{" "}
        </div>
      )}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        {" "}
        <TabsList>
          {" "}
          <TabsTrigger value="firms" className="gap-2" data-testid="tab-firms">
            {" "}
            <Building2 className="h-4 w-4" /> Select Auditor
          </TabsTrigger>{" "}
          <TabsTrigger value="configure" className="gap-2" data-testid="tab-configure">
            {" "}
            <FileCheck className="h-4 w-4" /> Configure Export
          </TabsTrigger>{" "}
          <TabsTrigger value="downloads" className="gap-2" data-testid="tab-downloads">
            {" "}
            <Package className="h-4 w-4" /> Downloads
          </TabsTrigger>{" "}
          <TabsTrigger value="export-jobs" className="gap-2" data-testid="tab-export-jobs">
            {" "}
            <FileSpreadsheet className="h-4 w-4" /> Export Jobs
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="firms" className="space-y-6">
          {" "}
          <div className="grid gap-4 md:grid-cols-2">
            {" "}
            {templatesLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <Card key={i}>
                    {" "}
                    <CardHeader className="flex flex-row items-start gap-4">
                      {" "}
                      <Skeleton className="w-16 h-16 rounded-md" />{" "}
                      <div className="flex-1 space-y-2">
                        {" "}
                        <Skeleton className="h-5 w-24" /> <Skeleton className="h-3 w-48" />{" "}
                      </div>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <Skeleton className="h-10 w-full" />{" "}
                    </CardContent>{" "}
                  </Card>
                ))
              : templates.map((template) => (
                  <AuditorCard
                    key={template.id}
                    template={template}
                    isSelected={selectedFirm === template.id}
                    onSelect={() => setSelectedFirm(template.id)}
                  />
                ))}
          </div>{" "}
          {selectedFirm && (
            <div className="flex justify-end">
              {" "}
              <Button onClick={() => setActiveTab("configure")} data-testid="button-continue">
                {" "}
                Continue to Configure
                <ChevronRight className="h-4 w-4 ml-2" />{" "}
              </Button>{" "}
            </div>
          )}
        </TabsContent>{" "}
        <TabsContent value="configure" className="space-y-6">
          {" "}
          {!selectedFirm ? (
            <Card className="p-8 text-center">
              {" "}
              <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
              <h3 className="text-lg font-medium mb-2">No Auditor Selected</h3>{" "}
              <p className="text-muted-foreground mb-4">
                Please select an audit firm before configuring
              </p>{" "}
              <Button variant="outline" onClick={() => setActiveTab("firms")}>
                {" "}
                Select Auditor
              </Button>{" "}
            </Card>
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              {" "}
              <div className="lg:col-span-2 space-y-6">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg">Export Configuration</CardTitle>{" "}
                    <CardDescription>
                      Configure your compliance evidence package — select the framework, time
                      period, and evidence types to include
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-6">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Compliance Framework</Label>{" "}
                      <Select value={selectedFramework} onValueChange={setSelectedFramework}>
                        {" "}
                        <SelectTrigger data-testid="select-framework">
                          {" "}
                          <SelectValue placeholder="Select framework" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {FRAMEWORKS.map((fw) => (
                            <SelectItem key={fw.id} value={fw.id}>
                              {" "}
                              <div className="flex items-center gap-2">
                                {" "}
                                <span className="font-medium">{fw.name}</span>{" "}
                                <span className="text-muted-foreground text-xs">
                                  {" "}
                                  {fw.description}
                                </span>{" "}
                              </div>{" "}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Audit Period Start</Label>{" "}
                        <Popover>
                          {" "}
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !startDate && "text-muted-foreground",
                              )}
                              data-testid="button-start-date"
                            >
                              {" "}
                              <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                              {startDate ? format(startDate, "PPP") : "Pick a date"}
                            </Button>
                          </PopoverTrigger>{" "}
                          <PopoverContent className="w-auto p-0" align="start">
                            {" "}
                            <Calendar
                              mode="single"
                              selected={startDate}
                              onSelect={setStartDate}
                              initialFocus
                            />{" "}
                          </PopoverContent>{" "}
                        </Popover>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Audit Period End</Label>{" "}
                        <Popover>
                          {" "}
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !endDate && "text-muted-foreground",
                              )}
                              data-testid="button-end-date"
                            >
                              {" "}
                              <CalendarIcon className="mr-2 h-4 w-4" />{" "}
                              {endDate ? format(endDate, "PPP") : "Pick a date"}
                            </Button>
                          </PopoverTrigger>{" "}
                          <PopoverContent className="w-auto p-0" align="start">
                            {" "}
                            <Calendar
                              mode="single"
                              selected={endDate}
                              onSelect={setEndDate}
                              initialFocus
                            />{" "}
                          </PopoverContent>{" "}
                        </Popover>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                {selectedTemplate && (
                  <Card>
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle className="text-lg">Package Sections</CardTitle>{" "}
                      <CardDescription>
                        {" "}
                        Sections included in the {selectedTemplate.name} export package
                      </CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent>
                      {" "}
                      <div className="grid gap-3 sm:grid-cols-2">
                        {" "}
                        {selectedTemplate.sections?.map((section) => (
                          <div
                            key={section.id}
                            className="flex items-start gap-3 p-3 rounded-md border"
                          >
                            {" "}
                            <Checkbox
                              id={section.id}
                              checked={true}
                              disabled={section.required}
                            />{" "}
                            <div className="space-y-1">
                              {" "}
                              <Label
                                htmlFor={section.id}
                                className="text-sm font-medium flex items-center gap-2"
                              >
                                {" "}
                                {section.name}
                                {section.required && (
                                  <Badge variant="secondary" className="text-xs">
                                    {" "}
                                    Required
                                  </Badge>
                                )}
                              </Label>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                {section.description}
                              </p>{" "}
                            </div>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
              </div>{" "}
              <div className="space-y-6">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <FirmLogo firmId={selectedFirm} size="sm" />{" "}
                      {templates.find((t) => t.id === selectedFirm)?.name}
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Framework</span>{" "}
                        <span className="font-medium">
                          {" "}
                          {FRAMEWORKS.find((f) => f.id === selectedFramework)?.name}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Period</span>{" "}
                        <span className="font-medium">
                          {" "}
                          {startDate && endDate
                            ? `${format(startDate, "PP")} - ${format(endDate, "PP")}`
                            : "Not set"}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex items-center justify-between text-sm">
                        {" "}
                        <span className="text-muted-foreground">Sections</span>{" "}
                        <span className="font-medium">
                          {" "}
                          {selectedTemplate?.sections?.length || 0}
                        </span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                  <CardFooter>
                    {" "}
                    <Button
                      className="w-full"
                      onClick={handleGenerate}
                      disabled={generateMutation.isPending}
                      data-testid="button-generate"
                    >
                      {" "}
                      {generateMutation.isPending ? (
                        <>
                          {" "}
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...
                        </>
                      ) : (
                        <>
                          {" "}
                          <Package className="h-4 w-4 mr-2" /> Generate Package
                        </>
                      )}
                    </Button>{" "}
                  </CardFooter>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-base">What's Included</CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="text-sm text-muted-foreground space-y-2">
                    {" "}
                    <p>Your export package will include:</p>{" "}
                    <ul className="list-disc list-inside space-y-1">
                      {" "}
                      <li>Executive summary PDF</li> <li>Control matrix spreadsheet</li>{" "}
                      <li>Evidence index catalog</li> <li>Population & sampling data</li>{" "}
                      <li>Exception reports</li> <li>Management assertions</li>{" "}
                      <li>Remediation tracking</li>{" "}
                    </ul>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </div>{" "}
            </div>
          )}
        </TabsContent>{" "}
        <TabsContent value="downloads" className="space-y-6">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="text-lg">Recent Exports</CardTitle>{" "}
              <CardDescription>
                Download completed export packages or check the status of in-progress exports
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <div className="text-center py-8 text-muted-foreground">
                {" "}
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                <p className="text-sm">No export packages yet</p>{" "}
                <p className="text-xs mt-1"> Generated packages will appear here for download</p>{" "}
                <Button variant="outline" className="mt-4" onClick={() => setActiveTab("firms")}>
                  {" "}
                  Create Export
                </Button>{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="export-jobs" className="space-y-6">
          {" "}
          <Card>
            {" "}
            <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
              {" "}
              <div>
                {" "}
                <CardTitle className="text-lg" data-testid="text-export-jobs-title">
                  Export Job Tracking
                </CardTitle>{" "}
                <CardDescription>
                  Track all auditor export jobs — monitor progress, review results, and manage
                  export history
                </CardDescription>{" "}
              </div>{" "}
              <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                {" "}
                <DialogTrigger asChild>
                  <Button data-testid="button-create-export">
                    {" "}
                    <Plus className="h-4 w-4 mr-2" /> Create Export
                  </Button>
                </DialogTrigger>{" "}
                <DialogContent className="sm:max-w-lg">
                  {" "}
                  <DialogHeader>
                    {" "}
                    <DialogTitle>Create Export Job</DialogTitle>{" "}
                    <DialogDescription>
                      {" "}
                      Configure and submit a new export job for processing.
                    </DialogDescription>{" "}
                  </DialogHeader>{" "}
                  <div className="space-y-4 py-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Export Type</Label>{" "}
                      <Select value={newExportType} onValueChange={setNewExportType}>
                        {" "}
                        <SelectTrigger data-testid="select-export-type">
                          {" "}
                          <SelectValue placeholder="Select export type" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {EXPORT_TYPES.map((t) => (
                            <SelectItem
                              key={t.value}
                              value={t.value}
                              data-testid={`option-export-type-${t.value}`}
                            >
                              {" "}
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Format</Label>{" "}
                      <Select value={newFormat} onValueChange={setNewFormat}>
                        {" "}
                        <SelectTrigger data-testid="select-format">
                          {" "}
                          <SelectValue placeholder="Select format" />{" "}
                        </SelectTrigger>{" "}
                        <SelectContent>
                          {" "}
                          {EXPORT_FORMATS.map((f) => (
                            <SelectItem
                              key={f.value}
                              value={f.value}
                              data-testid={`option-format-${f.value}`}
                            >
                              {" "}
                              {f.label}
                            </SelectItem>
                          ))}
                        </SelectContent>{" "}
                      </Select>{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Included Modules</Label>{" "}
                      <div className="grid gap-2 sm:grid-cols-2">
                        {" "}
                        {INCLUDED_MODULES.map((mod) => (
                          <div key={mod.value} className="flex items-center gap-2">
                            {" "}
                            <Checkbox
                              id={`module-${mod.value}`}
                              checked={newModules.includes(mod.value)}
                              onCheckedChange={() => toggleModule(mod.value)}
                              data-testid={`checkbox-module-${mod.value}`}
                            />{" "}
                            <Label
                              htmlFor={`module-${mod.value}`}
                              className="text-sm cursor-pointer"
                            >
                              {" "}
                              {mod.label}
                            </Label>{" "}
                          </div>
                        ))}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="flex justify-end gap-2">
                    {" "}
                    <Button
                      variant="outline"
                      onClick={() => setCreateDialogOpen(false)}
                      data-testid="button-cancel-export"
                    >
                      {" "}
                      Cancel
                    </Button>{" "}
                    <Button
                      onClick={handleCreateExportJob}
                      disabled={createExportJobMutation.isPending}
                      data-testid="button-submit-export"
                    >
                      {" "}
                      {createExportJobMutation.isPending ? (
                        <>
                          {" "}
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating...
                        </>
                      ) : (
                        <>
                          {" "}
                          <Plus className="h-4 w-4 mr-2" /> Create Job
                        </>
                      )}
                    </Button>{" "}
                  </div>{" "}
                </DialogContent>{" "}
              </Dialog>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {exportJobsLoading ? (
                <div className="space-y-3">
                  {" "}
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : exportJobs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {" "}
                  <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 opacity-50" />{" "}
                  <p className="text-sm" data-testid="text-no-export-jobs">
                    No export jobs found
                  </p>{" "}
                  <p className="text-xs mt-1"> Create a new export job to get started</p>{" "}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {" "}
                  <Table data-testid="table-export-jobs">
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Job ID</TableHead> <TableHead>Export Type</TableHead>{" "}
                        <TableHead>Format</TableHead> <TableHead>Status</TableHead>{" "}
                        <TableHead>File Size</TableHead> <TableHead>Generated At</TableHead>{" "}
                        <TableHead>Requested By</TableHead> <TableHead>Actions</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {exportJobs.map((job) => (
                        <TableRow key={job.id} data-testid={`row-export-job-${job.id}`}>
                          {" "}
                          <TableCell
                            className="font-mono text-xs"
                            data-testid={`text-job-id-${job.id}`}
                          >
                            {" "}
                            {job.jobId}
                          </TableCell>{" "}
                          <TableCell data-testid={`text-export-type-${job.id}`}>
                            {" "}
                            {formatExportType(job.exportType)}
                          </TableCell>{" "}
                          <TableCell data-testid={`text-format-${job.id}`}>
                            {" "}
                            <Badge variant="secondary" className="text-xs">
                              {" "}
                              {(job.format || "pdf").toUpperCase()}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell data-testid={`text-status-${job.id}`}>
                            {" "}
                            <Badge
                              className={cn("gap-1", getStatusBadgeClasses(job.status || "queued"))}
                            >
                              {" "}
                              {job.status === "generating" && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              {job.status === "completed" && <CheckCircle2 className="h-3 w-3" />}
                              {job.status === "failed" && <AlertCircle className="h-3 w-3" />}
                              {job.status === "queued" && <Clock className="h-3 w-3" />}
                              {job.status || "queued"}
                            </Badge>{" "}
                          </TableCell>{" "}
                          <TableCell data-testid={`text-file-size-${job.id}`}>
                            {" "}
                            {formatFileSize(job.fileSize)}
                          </TableCell>{" "}
                          <TableCell data-testid={`text-generated-at-${job.id}`}>
                            {" "}
                            {job.generatedAt ? format(new Date(job.generatedAt), "PPp") : "-"}
                          </TableCell>{" "}
                          <TableCell data-testid={`text-requested-by-${job.id}`}>
                            {" "}
                            {job.requestedBy || "-"}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <div className="flex items-center gap-1">
                              {" "}
                              {job.status === "completed" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDownloadJob(job)}
                                  data-testid={`button-download-job-${job.id}`}
                                >
                                  {" "}
                                  <Download className="h-3.5 w-3.5 mr-1" /> Download
                                </Button>
                              )}
                              {job.status === "failed" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRetryJob(job)}
                                  disabled={createExportJobMutation.isPending}
                                  data-testid={`button-retry-job-${job.id}`}
                                >
                                  {" "}
                                  <RotateCcw className="h-3.5 w-3.5 mr-1" /> Retry
                                </Button>
                              )}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}

export function AuditorExportsContent() {
  return <AuditorExportsInner showHeader={false} />;
}

export default function AuditorExports() {
  return <AuditorExportsInner />;
}
