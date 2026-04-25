import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchWithCsrf } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  FileText,
  Clock,
  CheckCircle,
  Upload,
  Building2,
  Calendar,
  AlertCircle,
  Play,
} from "lucide-react";
import { format } from "date-fns";

interface SubmissionTemplate {
  id: string;
  regulatorName: string;
  regulatorCode: string;
  templateName: string;
  jurisdiction: string;
  frequency: "annual" | "quarterly" | "monthly" | "ad-hoc";
  category: string;
  lastUpdated: string;
  fieldsCount: number;
  automationLevel: number;
}

interface SubmissionJob {
  id: string;
  templateId: string;
  templateName: string;
  regulatorName: string;
  status: "pending" | "in-progress" | "completed" | "failed" | "scheduled";
  dueDate: string;
  submittedAt?: string;
  progress: number;
  errorMessage?: string;
}

interface SubmissionStats {
  templatesAvailable: number;
  pendingSubmissions: number;
  completedSubmissions: number;
  successRate: number;
}

const frequencyColors = {
  annual: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  quarterly: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  monthly: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "ad-hoc": "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  "in-progress": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  scheduled: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
};

const statusIcons = {
  pending: Clock,
  "in-progress": Play,
  completed: CheckCircle,
  failed: AlertCircle,
  scheduled: Calendar,
};

const formatStatus = (status: string): string => {
  return status
    .replace(/-/g, "_")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export default function RegulatorSubmissions() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [startedJobs, setStartedJobs] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("jobs");

  const createJobMutation = useMutation({
    mutationFn: async (template: SubmissionTemplate) => {
      const res = await fetchWithCsrf("/api/submissions/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: template.id }),
      });
      if (!res.ok) throw new Error("Failed to create submission job");
      return res.json();
    },
    onSuccess: (_, template) => {
      queryClient.invalidateQueries({ queryKey: ["/api/submissions/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/submissions/templates"] });
      toast({
        title: "Submission Job Created",
        description: `${template.templateName} job added to queue`,
      });
      setActiveTab("jobs");
    },
    onError: () => {
      toast({ title: "Failed to create job", variant: "destructive" });
    },
  });

  const startJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      const res = await fetchWithCsrf(`/api/submissions/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "in-progress" }),
      });
      if (!res.ok) throw new Error("Failed to start job");
      return res.json();
    },
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/submissions/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/submissions/templates"] });
      setStartedJobs((prev) => new Set(prev).add(jobId));
    },
    onError: () => {
      toast({ title: "Failed to start submission", variant: "destructive" });
    },
  });

  const {
    data: templatesData,
    isLoading: isLoadingTemplates,
    isError: isErrorTemplates,
  } = useQuery<{
    templates: SubmissionTemplate[];
    stats: SubmissionStats;
  }>({
    queryKey: ["/api/submissions/templates"],
  });

  const {
    data: jobsData,
    isLoading: isLoadingJobs,
    isError: isErrorJobs,
  } = useQuery<{
    jobs: SubmissionJob[];
  }>({
    queryKey: ["/api/submissions/jobs"],
  });

  const stats = templatesData?.stats ?? {
    templatesAvailable: 0,
    pendingSubmissions: 0,
    completedSubmissions: 0,
    successRate: 0,
  };
  const templates = templatesData?.templates ?? [];
  const jobs = jobsData?.jobs ?? [];

  return (
    <div className="space-y-6">
      {" "}
      <div data-testid="header-submissions">
        {" "}
        <h1
          className="text-2xl font-semibold flex items-center gap-2"
          data-testid="title-submissions"
        >
          {" "}
          <Upload className="h-8 w-8 text-primary" /> Regulator Submissions
        </h1>{" "}
        <p className="text-muted-foreground mt-1" data-testid="description-submissions">
          Automated regulatory filing and submission management
        </p>{" "}
      </div>{" "}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <Card data-testid="stat-templates-available">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Templates Available</p>{" "}
                <p className="text-3xl font-bold">{stats.templatesAvailable}</p>{" "}
              </div>{" "}
              <FileText className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-pending-submissions">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Pending Submissions</p>{" "}
                <p className="text-3xl font-bold">{stats.pendingSubmissions}</p>{" "}
              </div>{" "}
              <Clock className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-completed-submissions">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Completed</p>{" "}
                <p className="text-3xl font-bold">{stats.completedSubmissions}</p>{" "}
              </div>{" "}
              <CheckCircle className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="stat-success-rate">
          {" "}
          <CardContent className="pt-6">
            {" "}
            <div className="flex items-center justify-between">
              {" "}
              <div>
                {" "}
                <p className="text-sm text-muted-foreground">Success Rate</p>{" "}
                <p className="text-3xl font-bold">{stats.successRate}%</p>{" "}
              </div>{" "}
              <Upload className="h-10 w-10 text-muted-foreground/30" />{" "}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {" "}
        <TabsList data-testid="tabs-submissions">
          {" "}
          <TabsTrigger value="jobs" data-testid="tab-jobs">
            {" "}
            <Clock className="h-4 w-4 mr-2" /> Submission Jobs
          </TabsTrigger>{" "}
          <TabsTrigger value="templates" data-testid="tab-templates">
            {" "}
            <FileText className="h-4 w-4 mr-2" /> Templates
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="jobs" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <Clock className="h-5 w-5" /> Submission Jobs
              </CardTitle>{" "}
              <CardDescription>Active and scheduled regulatory submissions</CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingJobs ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : jobs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <Clock className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No submission jobs</p>{" "}
                  <p className="text-xs mt-1">Create a submission from available templates</p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {jobs.map((job) => {
                      const StatusIcon = statusIcons[job.status];
                      return (
                        <div
                          key={job.id}
                          className="p-4 rounded-md border"
                          data-testid={`job-${job.id}`}
                        >
                          {" "}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            {" "}
                            <div className="flex items-center gap-2">
                              {" "}
                              <div className="p-2 rounded-md bg-muted">
                                {" "}
                                <StatusIcon className="h-5 w-5" />{" "}
                              </div>{" "}
                              <div>
                                {" "}
                                <p className="font-medium">{job.templateName}</p>{" "}
                                <p className="text-xs text-muted-foreground">
                                  {" "}
                                  {job.regulatorName}
                                </p>{" "}
                              </div>{" "}
                            </div>{" "}
                            <Badge className={statusColors[job.status]} variant="outline">
                              {" "}
                              {formatStatus(job.status)}
                            </Badge>{" "}
                          </div>{" "}
                          {job.status === "in-progress" && (
                            <div className="mb-3">
                              {" "}
                              <Progress value={job.progress} className="h-2" />{" "}
                              <p className="text-xs text-muted-foreground mt-1">
                                {" "}
                                {job.progress}% complete
                              </p>{" "}
                            </div>
                          )}
                          {job.errorMessage && (
                            <div className="mb-3 p-2 rounded bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 text-sm">
                              {" "}
                              {job.errorMessage}
                            </div>
                          )}
                          <div className="flex items-center justify-between text-sm">
                            {" "}
                            <div className="flex items-center gap-4 text-muted-foreground">
                              {" "}
                              <span className="flex items-center gap-1">
                                {" "}
                                <Calendar className="h-3 w-3" /> Due: {job.dueDate}
                              </span>{" "}
                              {job.submittedAt && (
                                <span className="flex items-center gap-1">
                                  {" "}
                                  <CheckCircle className="h-3 w-3 text-green-500" /> Submitted:{" "}
                                  {job.submittedAt}
                                </span>
                              )}
                            </div>{" "}
                            {job.status === "pending" && (
                              <Button
                                size="sm"
                                data-testid={`button-start-job-${job.id}`}
                                disabled={startJobMutation.isPending}
                                onClick={() => startJobMutation.mutate(job.id)}
                              >
                                {" "}
                                <Play className="h-3 w-3 mr-1" />{" "}
                                {startedJobs.has(job.id) ? "Running..." : "Start"}
                              </Button>
                            )}
                          </div>{" "}
                        </div>
                      );
                    })}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="templates" className="mt-4">
          {" "}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle className="flex items-center gap-2">
                {" "}
                <FileText className="h-5 w-5" /> Submission Templates
              </CardTitle>{" "}
              <CardDescription>
                Pre-configured templates for regulatory filings
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoadingTemplates ? (
                <div className="space-y-3">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : templates.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  {" "}
                  <FileText className="h-12 w-12 mb-3 opacity-40" />{" "}
                  <p className="text-sm font-medium">No templates available</p>{" "}
                  <p className="text-xs mt-1">
                    Templates will be added as regulators are configured
                  </p>{" "}
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  {" "}
                  <div className="space-y-3">
                    {" "}
                    {templates.map((template) => (
                      <div
                        key={template.id}
                        className="p-4 rounded-md border"
                        data-testid={`template-${template.id}`}
                      >
                        {" "}
                        <div className="flex items-start justify-between gap-2 mb-2">
                          {" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="p-2 rounded-md bg-muted">
                              {" "}
                              <Building2 className="h-5 w-5" />{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <p className="font-medium">{template.templateName}</p>{" "}
                              <p className="text-xs text-muted-foreground">
                                {" "}
                                {template.regulatorName} ({template.regulatorCode})
                              </p>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <Badge
                              className={frequencyColors[template.frequency]}
                              variant="outline"
                            >
                              {" "}
                              {template.frequency}
                            </Badge>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between mb-3">
                          {" "}
                          <span className="text-sm text-muted-foreground">
                            {" "}
                            {template.jurisdiction} - {template.category}
                          </span>{" "}
                        </div>{" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {" "}
                            <span>{template.fieldsCount} fields</span>{" "}
                            <span>Updated: {template.lastUpdated}</span>{" "}
                          </div>{" "}
                          <div className="flex items-center gap-2">
                            {" "}
                            <div className="text-xs text-muted-foreground">
                              {" "}
                              {template.automationLevel}% automated
                            </div>{" "}
                            <Button
                              size="sm"
                              variant="outline"
                              data-testid={`button-use-template-${template.id}`}
                              disabled={createJobMutation.isPending}
                              onClick={() => createJobMutation.mutate(template)}
                            >
                              {" "}
                              <Upload className="h-3 w-3 mr-1" /> Use Template
                            </Button>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>
                    ))}
                  </div>{" "}
                </ScrollArea>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
    </div>
  );
}
