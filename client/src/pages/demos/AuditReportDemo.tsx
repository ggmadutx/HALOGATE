import { useState } from "react";
import { Link } from "wouter";
import { SampleDataBanner } from "@/components/public/SampleDataBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Shield,
  CheckCircle2,
  Play,
  RefreshCw,
  Download,
  Calendar,
  Settings,
  Eye,
  FileSpreadsheet,
  Users,
  AlertTriangle,
  ClipboardList,
  Building2,
  GraduationCap,
  BarChart3,
  TrendingUp,
  Clock,
  FileDown,
  Layers,
  ArrowLeft,
} from "lucide-react";

interface ReportType {
  id: string;
  name: string;
  icon: typeof FileText;
  description: string;
  estimatedTime: string;
}

interface DataModule {
  id: string;
  name: string;
  icon: typeof Shield;
  recordCount: number;
  selected: boolean;
  status: "pending" | "aggregating" | "complete";
}

interface ReportStat {
  label: string;
  value: number;
  trend?: "up" | "down" | "neutral";
  percentage?: number;
}

const reportTypes: ReportType[] = [
  {
    id: "compliance-summary",
    name: "Compliance Summary",
    icon: Shield,
    description: "Overview of compliance posture",
    estimatedTime: "2-3 min",
  },
  {
    id: "dsar-status",
    name: "DSAR Status",
    icon: Users,
    description: "Data subject access request metrics and trends",
    estimatedTime: "1-2 min",
  },
  {
    id: "training-progress",
    name: "Training Progress",
    icon: GraduationCap,
    description: "Employee training completion and certification status",
    estimatedTime: "1-2 min",
  },
  {
    id: "incident-report",
    name: "Incident Report",
    icon: AlertTriangle,
    description: "Security incidents, breaches, and response metrics",
    estimatedTime: "2-3 min",
  },
  {
    id: "full-audit-trail",
    name: "Full Audit Trail",
    icon: ClipboardList,
    description: "audit log with all system activities",
    estimatedTime: "4-5 min",
  },
];

const initialModules: DataModule[] = [
  {
    id: "policies",
    name: "Policies",
    icon: FileText,
    recordCount: 17,
    selected: true,
    status: "pending",
  },
  {
    id: "controls",
    name: "Controls",
    icon: Shield,
    recordCount: 86,
    selected: true,
    status: "pending",
  },
  { id: "dsars", name: "DSARs", icon: Users, recordCount: 234, selected: true, status: "pending" },
  {
    id: "incidents",
    name: "Incidents",
    icon: AlertTriangle,
    recordCount: 12,
    selected: true,
    status: "pending",
  },
  {
    id: "training",
    name: "Training",
    icon: GraduationCap,
    recordCount: 156,
    selected: true,
    status: "pending",
  },
  {
    id: "vendors",
    name: "Vendors",
    icon: Building2,
    recordCount: 45,
    selected: true,
    status: "pending",
  },
];

const dateRangeOptions = [
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "90d", label: "Last 90 Days" },
  { id: "1y", label: "Last Year" },
  { id: "custom", label: "Custom Range" },
];

export default function AuditReportDemo() {
  const [activePhase, setActivePhase] = useState<"configure" | "generate" | "preview" | "export">(
    "configure",
  );
  const [selectedReportType, setSelectedReportType] = useState<ReportType | null>(null);
  const [selectedDateRange, setSelectedDateRange] = useState("30d");
  const [modules, setModules] = useState<DataModule[]>(initialModules);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [reportStats, setReportStats] = useState<ReportStat[]>([]);
  const [chartData, setChartData] = useState<number[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const { toast } = useToast();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, `[${timestamp}] ${message}`]);
  };

  const handleReportTypeSelect = (report: ReportType) => {
    setSelectedReportType(report);
    addLog(`Selected report type: ${report.name}`);
  };

  const handleModuleToggle = (moduleId: string) => {
    setModules((prev) =>
      prev.map((m) => (m.id === moduleId ? { ...m, selected: !m.selected } : m)),
    );
    const module = modules.find((m) => m.id === moduleId);
    if (module) {
      addLog(`${module.selected ? "Deselected" : "Selected"} module: ${module.name}`);
    }
  };

  const handleDateRangeSelect = (rangeId: string) => {
    setSelectedDateRange(rangeId);
    const range = dateRangeOptions.find((r) => r.id === rangeId);
    if (range) {
      addLog(`Date range set to: ${range.label}`);
    }
  };

  const startGeneration = async () => {
    if (!selectedReportType) return;

    const selectedModules = modules.filter((m) => m.selected);
    if (selectedModules.length === 0) {
      toast({
        title: "No Modules Selected",
        description: "Please select at least one data module to",
        variant: "destructive",
      });
      return;
    }

    setActivePhase("generate");
    setIsGenerating(true);
    setGenerationProgress(0);
    setModules((prev) => prev.map((m) => ({ ...m, status: "pending" })));
    addLog(`Starting report generation: ${selectedReportType.name}`);
    addLog(`Date range: ${dateRangeOptions.find((r) => r.id === selectedDateRange)?.label}`);
    addLog(`Modules included: ${selectedModules.length}`);

    const progressPerModule = 85 / selectedModules.length;
    let currentProgress = 0;

    for (let i = 0; i < selectedModules.length; i++) {
      const module = selectedModules[i];

      setModules((prev) =>
        prev.map((m) => (m.id === module.id ? { ...m, status: "aggregating" } : m)),
      );

      addLog(`Aggregating data from ${module.name}...`);

      for (let p = 0; p <= 100; p += 25) {
        await new Promise((r) => setTimeout(r, 100));
      }

      setModules((prev) =>
        prev.map((m) => (m.id === module.id ? { ...m, status: "complete" } : m)),
      );

      currentProgress += progressPerModule;
      setGenerationProgress(Math.min(currentProgress, 85));

      addLog(` Processed ${module.recordCount} records from ${module.name}`);
      await new Promise((r) => setTimeout(r, 200));
    }

    addLog("Generating report visualizations...");
    setGenerationProgress(90);
    await new Promise((r) => setTimeout(r, 400));

    addLog("Compiling final report...");
    setGenerationProgress(95);
    await new Promise((r) => setTimeout(r, 300));

    const stats: ReportStat[] = [
      { label: "Overall Compliance", value: 94, trend: "up", percentage: 3 },
      { label: "Policies Reviewed", value: 15, trend: "neutral" },
      { label: "Active DSARs", value: 23, trend: "down", percentage: 12 },
      { label: "Controls Implemented", value: 78, trend: "up", percentage: 5 },
      { label: "Training Completion", value: 87, trend: "up", percentage: 8 },
      { label: "Vendor Assessments", value: 42, trend: "neutral" },
    ];
    setReportStats(stats);

    setChartData([65, 72, 78, 82, 86, 91, 94]);

    setGenerationProgress(100);
    setIsGenerating(false);
    addLog("Report generation complete!");

    toast({
      title: "Report Generated",
      description: `${selectedReportType.name}generated successfully`,
    });
  };

  const handleExport = async (format: "pdf" | "excel" | "csv") => {
    setActivePhase("export");
    setIsExporting(true);
    setExportFormat(format);

    const formatLabel = format.toUpperCase();
    addLog(`Exporting report as ${formatLabel}...`);

    for (let p = 0; p <= 100; p += 20) {
      await new Promise((r) => setTimeout(r, 150));
    }

    setIsExporting(false);
    addLog(`Export complete: ${selectedReportType?.name}_${selectedDateRange}.${format}`);

    toast({
      title: "Export Complete",
      description: `Report exported as${formatLabel}`,
    });
  };

  const handleReset = () => {
    setActivePhase("configure");
    setSelectedReportType(null);
    setSelectedDateRange("30d");
    setModules(initialModules.map((m) => ({ ...m, selected: true, status: "pending" })));
    setIsGenerating(false);
    setGenerationProgress(0);
    setReportStats([]);
    setChartData([]);
    setIsExporting(false);
    setExportFormat(null);
    setLogs([]);
  };

  const selectedModulesCount = modules.filter((m) => m.selected).length;
  const totalRecords = modules.filter((m) => m.selected).reduce((acc, m) => acc + m.recordCount, 0);

  const completedPhases = {
    configure: selectedReportType !== null && selectedModulesCount > 0,
    generate: generationProgress === 100,
    preview: generationProgress === 100,
    export: exportFormat !== null && !isExporting,
  };

  return (
    <div className="min-h-screen bg-background">
      {" "}
      <SampleDataBanner
        message="This demo uses sample data for illustration. No real data is created or stored."
        className="mx-6 mt-4"
        data-testid="banner-sample-demo"
      />{" "}
      <div className="border-b bg-card">
        {" "}
        <div className="container mx-auto px-6 py-4">
          {" "}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {" "}
            <div className="flex items-center gap-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back-to-demos"
                asChild
                aria-label="Go back"
              >
                <Link href="/demos">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <div>
                {" "}
                <h1 className="text-2xl font-bold" data-testid="text-demo-title">
                  Audit Report Generation Demo
                </h1>{" "}
                <p className="text-muted-foreground">
                  Automated compliance report generation workflow
                </p>{" "}
              </div>{" "}
            </div>{" "}
            <div className="flex items-center gap-2">
              {" "}
              <Badge variant="outline" className="text-sm">
                {" "}
                <BarChart3 className="h-3 w-3 mr-1" /> Demo Mode
              </Badge>{" "}
              <Button variant="outline" size="sm" onClick={handleReset} data-testid="button-reset">
                {" "}
                <RefreshCw className="h-4 w-4 mr-2" /> Reset
              </Button>{" "}
              <Button size="sm" data-testid="button-schedule-demo" asChild>
                <Link href="/request-demo">
                  {" "}
                  <Calendar className="h-4 w-4 mr-2" /> Schedule Demo
                </Link>
              </Button>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="container mx-auto px-6 py-6">
        {" "}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
          {" "}
          <Card className={activePhase === "configure" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Settings className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Configure
                </CardTitle>{" "}
                {completedPhases.configure && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                Select report type and options
              </p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("configure")}
                variant={activePhase === "configure" ? "default" : "outline"}
                data-testid="button-phase-configure"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "generate" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Layers className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Generate
                </CardTitle>{" "}
                {completedPhases.generate && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Aggregate data from modules</p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("generate")}
                variant={activePhase === "generate" ? "default" : "outline"}
                disabled={!completedPhases.configure}
                data-testid="button-phase-generate"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "preview" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Eye className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Preview
                </CardTitle>{" "}
                {completedPhases.preview && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">
                Review report and statistics
              </p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("preview")}
                variant={activePhase === "preview" ? "default" : "outline"}
                disabled={!completedPhases.generate}
                data-testid="button-phase-preview"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
          <Card className={activePhase === "export" ? "ring-2 ring-primary" : ""}>
            {" "}
            <CardHeader className="pb-2">
              {" "}
              <div className="flex items-center justify-between gap-2">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <div className="p-2 rounded-md bg-primary/10">
                    {" "}
                    <Download className="h-4 w-4 text-primary" />{" "}
                  </div>{" "}
                  Export
                </CardTitle>{" "}
                {completedPhases.export && <CheckCircle2 className="h-5 w-5 text-green-600" />}
              </div>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              <p className="text-sm text-muted-foreground mb-3">Download as PDF/Excel/CSV</p>{" "}
              <Button
                size="sm"
                onClick={() => setActivePhase("export")}
                variant={activePhase === "export" ? "default" : "outline"}
                disabled={!completedPhases.generate}
                data-testid="button-phase-export"
              >
                {" "}
                View
              </Button>{" "}
            </CardContent>{" "}
          </Card>{" "}
        </div>{" "}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {" "}
          <div className="lg:col-span-2">
            {" "}
            {activePhase === "configure" && (
              <div className="space-y-6">
                {" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle>Report Type</CardTitle>{" "}
                    <CardDescription>
                      Select the type of audit report to generate
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {" "}
                      {reportTypes.map((report) => (
                        <div
                          key={report.id}
                          className={`flex items-center gap-3 p-4 border rounded-md cursor-pointer transition-colors ${
                            selectedReportType?.id === report.id
                              ? "ring-2 ring-primary bg-primary/5"
                              : "hover-elevate"
                          }`}
                          onClick={() => handleReportTypeSelect(report)}
                          data-testid={`report-type-${report.id}`}
                        >
                          {" "}
                          <div className="p-2 rounded-md bg-muted flex-shrink-0">
                            {" "}
                            <report.icon className="h-5 w-5" />{" "}
                          </div>{" "}
                          <div className="min-w-0 flex-1">
                            {" "}
                            <div className="font-medium text-sm">{report.name}</div>{" "}
                            <div className="text-xs text-muted-foreground truncate">
                              {report.description}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                            {" "}
                            <Clock className="h-3 w-3" /> {report.estimatedTime}
                          </div>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="flex items-center gap-2">
                      {" "}
                      <Calendar className="h-5 w-5" /> Date Range
                    </CardTitle>{" "}
                    <CardDescription>Select the time period for the report</CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex flex-wrap gap-2">
                      {" "}
                      {dateRangeOptions.map((range) => (
                        <Button
                          key={range.id}
                          variant={selectedDateRange === range.id ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleDateRangeSelect(range.id)}
                          data-testid={`date-range-${range.id}`}
                        >
                          {" "}
                          {range.label}
                        </Button>
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle>Data Modules</CardTitle>{" "}
                    <CardDescription>
                      {" "}
                      Select which modules to include in the report ({selectedModulesCount}{" "}
                      selected, {totalRecords} total records)
                    </CardDescription>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {" "}
                      {modules.map((module) => (
                        <div
                          key={module.id}
                          className={`flex items-center gap-3 p-3 border rounded-md cursor-pointer transition-colors ${
                            module.selected ? "bg-primary/5 border-primary/30" : ""
                          }`}
                          onClick={() => handleModuleToggle(module.id)}
                          data-testid={`module-${module.id}`}
                        >
                          {" "}
                          <Checkbox
                            checked={module.selected}
                            onCheckedChange={() => handleModuleToggle(module.id)}
                            data-testid={`checkbox-module-${module.id}`}
                          />{" "}
                          <div className="p-1.5 rounded-md bg-muted">
                            {" "}
                            <module.icon className="h-4 w-4" />{" "}
                          </div>{" "}
                          <div className="min-w-0 flex-1">
                            {" "}
                            <div className="text-sm font-medium">{module.name}</div>{" "}
                            <div className="text-xs text-muted-foreground">
                              {module.recordCount} records
                            </div>{" "}
                          </div>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                {selectedReportType && selectedModulesCount > 0 && (
                  <div className="flex justify-end">
                    {" "}
                    <Button onClick={startGeneration} data-testid="button-start-generation">
                      {" "}
                      <Play className="h-4 w-4 mr-2" /> Generate Report
                    </Button>{" "}
                  </div>
                )}
              </div>
            )}
            {activePhase === "generate" && (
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
                        <Layers className="h-5 w-5" /> Data Aggregation
                      </CardTitle>{" "}
                      <CardDescription>
                        Collecting and processing data from selected
                      </CardDescription>{" "}
                    </div>{" "}
                    <Badge variant={isGenerating ? "secondary" : "default"}>
                      {" "}
                      {isGenerating ? (
                        <>
                          {" "}
                          <RefreshCw className="h-3 w-3 mr-1 animate-spin" /> Processing
                        </>
                      ) : (
                        <>
                          {" "}
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Complete
                        </>
                      )}
                    </Badge>{" "}
                  </div>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="mb-6">
                    {" "}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      {" "}
                      <span className="text-sm font-medium">Overall Progress</span>{" "}
                      <span className="text-sm text-muted-foreground">
                        {Math.round(generationProgress)}%
                      </span>{" "}
                    </div>{" "}
                    <Progress
                      value={generationProgress}
                      className="h-3"
                      data-testid="progress-generation"
                    />{" "}
                  </div>{" "}
                  <div className="space-y-3">
                    {" "}
                    {modules
                      .filter((m) => m.selected)
                      .map((module) => (
                        <div
                          key={module.id}
                          className="flex items-center justify-between gap-4 p-3 border rounded-md"
                          data-testid={`aggregation-${module.id}`}
                        >
                          {" "}
                          <div className="flex items-center gap-3">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <module.icon className="h-4 w-4" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="font-medium text-sm">{module.name}</div>{" "}
                              <div className="text-xs text-muted-foreground">
                                {module.recordCount} records
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            {module.status === "pending" && (
                              <Badge variant="outline">
                                {" "}
                                <Clock className="h-3 w-3 mr-1" /> Pending
                              </Badge>
                            )}
                            {module.status === "aggregating" && (
                              <Badge variant="secondary">
                                {" "}
                                <RefreshCw className="h-3 w-3 mr-1 animate-spin" /> Aggregating
                              </Badge>
                            )}
                            {module.status === "complete" && (
                              <Badge variant="default" className="bg-green-600">
                                {" "}
                                <CheckCircle2 className="h-3 w-3 mr-1" /> Complete
                              </Badge>
                            )}
                          </div>{" "}
                        </div>
                      ))}
                  </div>{" "}
                  {generationProgress === 100 && (
                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md">
                      {" "}
                      <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                        {" "}
                        <CheckCircle2 className="h-5 w-5" />{" "}
                        <span className="font-medium">Report generation complete</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                        {" "}
                        All data has been aggregated. Ready for preview.
                      </p>{" "}
                      <Button
                        className="mt-3"
                        onClick={() => setActivePhase("preview")}
                        data-testid="button-proceed-preview"
                      >
                        {" "}
                        View Report Preview
                      </Button>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
            {activePhase === "preview" && (
              <div className="space-y-6">
                {" "}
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
                          {selectedReportType && <selectedReportType.icon className="h-5 w-5" />}
                          {selectedReportType?.name}
                        </CardTitle>{" "}
                        <CardDescription>
                          {" "}
                          Report Period:{" "}
                          {dateRangeOptions.find((r) => r.id === selectedDateRange)?.label}
                        </CardDescription>{" "}
                      </div>{" "}
                      <Badge variant="secondary">Preview</Badge>{" "}
                    </div>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                      {" "}
                      {reportStats.map((stat, index) => (
                        <div
                          key={index}
                          className="p-4 border rounded-md"
                          data-testid={`stat-${index}`}
                        >
                          {" "}
                          <div className="text-sm text-muted-foreground mb-1">
                            {stat.label}
                          </div>{" "}
                          <div className="flex items-center justify-between gap-2">
                            {" "}
                            <span className="text-2xl font-bold">
                              {" "}
                              {stat.label.includes("Compliance") ||
                              stat.label.includes("Completion")
                                ? `${stat.value}%`
                                : stat.value}
                            </span>{" "}
                            {stat.trend && stat.percentage && (
                              <Badge
                                variant="outline"
                                className={
                                  stat.trend === "up"
                                    ? "text-green-600 border-green-600"
                                    : stat.trend === "down"
                                      ? "text-red-600 border-red-600"
                                      : ""
                                }
                              >
                                {" "}
                                <TrendingUp
                                  className={`h-3 w-3 mr-1 ${stat.trend === "down" ? "rotate-180" : ""}`}
                                />{" "}
                                {stat.percentage}%
                              </Badge>
                            )}
                          </div>{" "}
                        </div>
                      ))}
                    </div>{" "}
                    <div className="border rounded-md p-4">
                      {" "}
                      <div className="text-sm font-medium mb-4">
                        Compliance Trend (Last 7 Periods)
                      </div>{" "}
                      <div className="flex items-end gap-2 h-32">
                        {" "}
                        {chartData.map((value, index) => (
                          <div
                            key={index}
                            className="flex-1 bg-primary/20 rounded-t-md relative group"
                            style={{ height: `${value}%` }}
                            data-testid={`chart-bar-${index}`}
                          >
                            {" "}
                            <div
                              className="absolute bottom-0 left-0 right-0 bg-primary rounded-t-md transition-all"
                              style={{ height: `${value}%` }}
                            />{" "}
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                              {" "}
                              {value}%
                            </div>{" "}
                          </div>
                        ))}
                      </div>{" "}
                      <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                        {" "}
                        <span>Period 1</span> <span>Period 7</span>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <div className="flex justify-end">
                  {" "}
                  <Button
                    onClick={() => setActivePhase("export")}
                    data-testid="button-proceed-export"
                  >
                    {" "}
                    <Download className="h-4 w-4 mr-2" /> Export Report
                  </Button>{" "}
                </div>{" "}
              </div>
            )}
            {activePhase === "export" && (
              <Card>
                {" "}
                <CardHeader>
                  {" "}
                  <CardTitle className="flex items-center gap-2">
                    {" "}
                    <FileDown className="h-5 w-5" /> Export Report
                  </CardTitle>{" "}
                  <CardDescription>Choose your preferred export format</CardDescription>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {" "}
                    <div
                      className={`p-6 border rounded-md text-center cursor-pointer transition-colors ${
                        exportFormat === "pdf"
                          ? "ring-2 ring-primary bg-primary/5"
                          : "hover-elevate"
                      }`}
                      onClick={() => !isExporting && handleExport("pdf")}
                      data-testid="export-pdf"
                    >
                      {" "}
                      <div className="p-3 rounded-md bg-red-100 dark:bg-red-950 inline-block mb-3">
                        {" "}
                        <FileText className="h-8 w-8 text-red-600" />{" "}
                      </div>{" "}
                      <div className="font-medium">PDF Document</div>{" "}
                      <div className="text-sm text-muted-foreground mt-1">
                        Formatted for printing
                      </div>{" "}
                      {isExporting && exportFormat === "pdf" && (
                        <div className="mt-3">
                          {" "}
                          <RefreshCw className="h-4 w-4 animate-spin mx-auto" />{" "}
                        </div>
                      )}
                      {!isExporting && exportFormat === "pdf" && (
                        <Badge className="mt-3 bg-green-600">
                          {" "}
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Downloaded
                        </Badge>
                      )}
                    </div>{" "}
                    <div
                      className={`p-6 border rounded-md text-center cursor-pointer transition-colors ${
                        exportFormat === "excel"
                          ? "ring-2 ring-primary bg-primary/5"
                          : "hover-elevate"
                      }`}
                      onClick={() => !isExporting && handleExport("excel")}
                      data-testid="export-excel"
                    >
                      {" "}
                      <div className="p-3 rounded-md bg-green-100 dark:bg-green-950 inline-block mb-3">
                        {" "}
                        <FileSpreadsheet className="h-8 w-8 text-green-600" />{" "}
                      </div>{" "}
                      <div className="font-medium">Excel Spreadsheet</div>{" "}
                      <div className="text-sm text-muted-foreground mt-1">
                        With charts and formulas
                      </div>{" "}
                      {isExporting && exportFormat === "excel" && (
                        <div className="mt-3">
                          {" "}
                          <RefreshCw className="h-4 w-4 animate-spin mx-auto" />{" "}
                        </div>
                      )}
                      {!isExporting && exportFormat === "excel" && (
                        <Badge className="mt-3 bg-green-600">
                          {" "}
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Downloaded
                        </Badge>
                      )}
                    </div>{" "}
                    <div
                      className={`p-6 border rounded-md text-center cursor-pointer transition-colors ${
                        exportFormat === "csv"
                          ? "ring-2 ring-primary bg-primary/5"
                          : "hover-elevate"
                      }`}
                      onClick={() => !isExporting && handleExport("csv")}
                      data-testid="export-csv"
                    >
                      {" "}
                      <div className="p-3 rounded-md bg-blue-100 dark:bg-blue-950 inline-block mb-3">
                        {" "}
                        <FileText className="h-8 w-8 text-blue-600" />{" "}
                      </div>{" "}
                      <div className="font-medium">CSV Data</div>{" "}
                      <div className="text-sm text-muted-foreground mt-1">
                        Raw data for analysis
                      </div>{" "}
                      {isExporting && exportFormat === "csv" && (
                        <div className="mt-3">
                          {" "}
                          <RefreshCw className="h-4 w-4 animate-spin mx-auto" />{" "}
                        </div>
                      )}
                      {!isExporting && exportFormat === "csv" && (
                        <Badge className="mt-3 bg-green-600">
                          {" "}
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Downloaded
                        </Badge>
                      )}
                    </div>{" "}
                  </div>{" "}
                  {exportFormat && !isExporting && (
                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md">
                      {" "}
                      <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                        {" "}
                        <CheckCircle2 className="h-5 w-5" />{" "}
                        <span className="font-medium">Export successful</span>{" "}
                      </div>{" "}
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                        {" "}
                        Your {selectedReportType?.name} report has been downloaded as{" "}
                        {exportFormat.toUpperCase()}.
                      </p>{" "}
                    </div>
                  )}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
          <div className="space-y-6">
            {" "}
            <Card>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <CardTitle className="text-lg flex items-center gap-2">
                  {" "}
                  <ClipboardList className="h-4 w-4" /> Activity Log
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <ScrollArea className="h-[400px]">
                  {" "}
                  {logs.length === 0 ? (
                    <div className="text-sm text-muted-foreground text-center py-8">
                      {" "}
                      Activity will appear here as you interact with the demo.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {" "}
                      {logs.map((log, index) => (
                        <div
                          key={index}
                          className="text-xs font-mono text-muted-foreground py-1 border-b border-dashed last:border-0"
                          data-testid={`log-entry-${index}`}
                        >
                          {" "}
                          {log}
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>{" "}
              </CardContent>{" "}
            </Card>{" "}
            {selectedReportType && (
              <Card>
                {" "}
                <CardHeader className="pb-3">
                  {" "}
                  <CardTitle className="text-lg">Report Summary</CardTitle>{" "}
                </CardHeader>{" "}
                <CardContent>
                  {" "}
                  <div className="space-y-3 text-sm">
                    {" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <span className="text-muted-foreground">Report Type</span>{" "}
                      <span className="font-medium">{selectedReportType.name}</span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <span className="text-muted-foreground">Date Range</span>{" "}
                      <span className="font-medium">
                        {" "}
                        {dateRangeOptions.find((r) => r.id === selectedDateRange)?.label}
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <span className="text-muted-foreground">Modules</span>{" "}
                      <span className="font-medium">{selectedModulesCount} selected</span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between gap-2">
                      {" "}
                      <span className="text-muted-foreground">Total Records</span>{" "}
                      <span className="font-medium">{totalRecords.toLocaleString()}</span>{" "}
                    </div>{" "}
                    {generationProgress === 100 && (
                      <div className="flex items-center justify-between gap-2">
                        {" "}
                        <span className="text-muted-foreground">Status</span>{" "}
                        <Badge variant="default" className="bg-green-600">
                          Ready
                        </Badge>{" "}
                      </div>
                    )}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            )}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
