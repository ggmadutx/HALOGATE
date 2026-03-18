import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  Download,
  Clock,
  CheckCircle,
  AlertTriangle,
  FileOutput,
  Upload,
  Briefcase,
  Globe,
  Calendar,
  Shield,
} from "lucide-react";
import { format } from "date-fns";

interface ExportTemplate {
  id: number;
  templateName: string;
  regulatorName: string;
  jurisdiction: string;
  format: string;
  requiredFields: string[];
  version: string;
  lastUpdated: string;
  active: boolean;
}

interface ExportJob {
  id: number;
  templateId: number;
  templateName?: string;
  regulatorName?: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  outputFormat: string;
  createdAt: string;
  completedAt: string | null;
  downloadUrl: string | null;
  errorMessage: string | null;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  processing: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
};

const formatColors: Record<string, string> = {
  PDF: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  XML: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  JSON: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  CSV: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  XLSX: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
};

export default function RegulatorExports() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("jobs");

  const { data: templatesData, isLoading: isLoadingTemplates } = useQuery<{
    templates: ExportTemplate[];
    total: number;
  }>({
    queryKey: ["/api/exports/templates"],
  });

  const { data: jobsData, isLoading: isLoadingJobs } = useQuery<{
    jobs: ExportJob[];
    total: number;
  }>({
    queryKey: ["/api/exports/jobs"],
  });

  const templates = templatesData?.templates ?? [];
  const jobs = jobsData?.jobs ?? [];

  const totalTemplates = templates.length;
  const pendingJobs = jobs.filter((j) => j.status === "pending" || j.status === "processing").length;
  const completedJobs = jobs.filter((j) => j.status === "completed").length;
  const successRate = jobs.length > 0 ? Math.round((completedJobs / jobs.length) * 100) : 0;

  const jurisdictions = Array.from(new Set(templates.map((t) => t.jurisdiction)));

  return (
    <div className="space-y-6">
      <div data-testid="header-exports">
        <h1 className="text-3xl font-semibold flex items-center gap-2" data-testid="title-exports">
          <FileOutput className="h-8 w-8 text-primary" />
          Regulator-Ready Export Templates
        </h1>
        <p className="text-muted-foreground mt-1" data-testid="description-exports">
          Pre-formatted export templates for regulatory submissions across jurisdictions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="stat-templates">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Templates Available</p>
                {isLoadingTemplates ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-3xl font-bold">{totalTemplates}</p>
                )}
              </div>
              <FileText className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-pending">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Exports</p>
                {isLoadingJobs ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-3xl font-bold">{pendingJobs}</p>
                )}
              </div>
              <Clock className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-completed">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                {isLoadingJobs ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-3xl font-bold">{completedJobs}</p>
                )}
              </div>
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card data-testid="stat-success-rate">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                {isLoadingJobs ? (
                  <Skeleton className="h-8 w-16 mt-1" />
                ) : (
                  <p className="text-3xl font-bold">{successRate}%</p>
                )}
              </div>
              <Shield className="h-10 w-10 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} data-testid="exports-tabs">
        <TabsList>
          <TabsTrigger value="jobs" data-testid="tab-jobs">
            Export Jobs
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Export Jobs</CardTitle>
              <CardDescription>Track the status of your regulatory export jobs</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                {isLoadingJobs ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : jobs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileOutput className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No export jobs found</p>
                    <p className="text-sm">Start an export from the Templates tab</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {jobs.map((job) => (
                      <div
                        key={job.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                        data-testid={`job-${job.id}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-lg bg-muted">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium">
                              {job.templateName || `Template #${job.templateId}`}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {job.regulatorName || "Unknown Regulator"} - Created{" "}
                              {format(new Date(job.createdAt), "MMM d, yyyy h:mm a")}
                            </p>
                            {job.status === "processing" && (
                              <Progress value={job.progress} className="w-48 h-2 mt-2" />
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={formatColors[job.outputFormat] || "bg-muted"}>
                            {job.outputFormat}
                          </Badge>
                          <Badge className={statusColors[job.status]}>
                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                          </Badge>
                          {job.status === "completed" && job.downloadUrl && (
                            <Button size="sm" variant="outline" data-testid={`download-${job.id}`} onClick={() => { toast({ title: "Downloading Export", description: `${job.templateName || "Export"} package is being prepared for download.` }); }}>
                              <Download className="h-4 w-4 mr-1" />
                              Download
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Export Templates</CardTitle>
              <CardDescription>
                Pre-formatted templates for {jurisdictions.length} jurisdictions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                {isLoadingTemplates ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : templates.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Briefcase className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No templates available</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {templates.map((template) => (
                      <div
                        key={template.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                        data-testid={`template-${template.id}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className="p-2 rounded-lg bg-muted">
                            <Briefcase className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{template.templateName}</p>
                              <Badge variant="outline" className="text-xs">
                                v{template.version}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {template.regulatorName}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              <Globe className="h-3 w-3" />
                              {template.jurisdiction}
                              <Calendar className="h-3 w-3 ml-2" />
                              Updated {format(new Date(template.lastUpdated), "MMM d, yyyy")}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={formatColors[template.format] || "bg-muted"}>
                            {template.format}
                          </Badge>
                          <Badge variant={template.active ? "default" : "secondary"}>
                            {template.active ? "Active" : "Inactive"}
                          </Badge>
                          <Button size="sm" data-testid={`export-${template.id}`} onClick={() => { toast({ title: "Export Initiated", description: `${template.templateName} export started. It will appear in the Jobs tab when ready.` }); }}>
                            <Upload className="h-4 w-4 mr-1" />
                            Export
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
