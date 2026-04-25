import { useState } from "react";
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
import {
  FileText,
  History,
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Search,
  Activity,
  Archive,
  Scan,
  ArrowUpRight,
  Download,
  Zap,
  TrendingUp,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFrameworkAssessmentSchema, type FrameworkAssessment } from "@shared/schema";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function AuditArchiveManager() {
  const { toast } = useToast();
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null);

  const { data: assessments, isLoading } = useQuery<FrameworkAssessment[]>({
    queryKey: ["/api/compliance/framework-assessments"],
  });

  const { data: readiness } = useQuery<any>({
    queryKey: ["/api/compliance/audit-readiness"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/compliance/framework-assessments", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Report Archived",
        description: "The historical audit report has been successfully added to the archive.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/framework-assessments"] });
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/compliance/framework-assessments/${id}/analyze`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Analysis Initiated",
        description:
          "Sentinel AI is now scanning the historical report for gaps. This may take a few moments.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/framework-assessments"] });
    },
  });

  const harvestMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/compliance/framework-assessments/${id}/harvest`);
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Evidence Harvested",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/evidence-items"] });
    },
  });

  const remediateMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/compliance/framework-assessments/${id}/remediate`);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Remediation Project Created",
        description:
          "A new draft remediation plan has been generated in your inbox to resolve identified gaps.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/remediation/inbox"] });
    },
  });

  const form = useForm({
    resolver: zodResolver(insertFrameworkAssessmentSchema),
    defaultValues: {
      framework: "ISO 27001",
      assessmentType: "external_audit",
      assessmentDate: new Date().toISOString(),
      totalControls: 114,
      controlsImplemented: 0,
      assessor: "",
      certificateUrl: "https://halogate-storage.s3.amazonaws.com/temp/historical_audit.pdf",
    },
  });

  const selectedAssessment = assessments?.find((a) => a.id === selectedAssessmentId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-40 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Archive className="h-5 w-5 text-primary" />
            Audit & Evidence Archive
          </h3>
          <p className="text-sm text-muted-foreground">
            Manage historical compliance documents and perform AI gap analysis for migration
            planning.
          </p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Upload className="h-4 w-4" />
              Archive Prior Report
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Archive Legacy Audit Report</DialogTitle>
              <DialogDescription>
                Upload a formal audit report (SOC2, ISO, SAR) to enable AI inheritance and gap
                mapping.
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit((data) => uploadMutation.mutate(data))}
                className="space-y-4 py-4"
              >
                <FormField
                  control={form.control}
                  name="framework"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Compliance Framework</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select framework" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="ISO 27001">ISO 27001:2022</SelectItem>
                          <SelectItem value="SOC 2 Type II">SOC 2 Type II</SelectItem>
                          <SelectItem value="GDPR">GDPR Assessment</SelectItem>
                          <SelectItem value="FedRAMP Moderate">FedRAMP Moderate</SelectItem>
                          <SelectItem value="HIPAA">HIPAA Security Rule</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="assessmentDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assessment Date</FormLabel>
                        <Input type="date" {...field} value={field.value.split("T")[0]} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="assessor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assessor / Auditor</FormLabel>
                        <Input placeholder="e.g. KPMG, Deloitte" {...field} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="certificateUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Report Document (URL/Path)</FormLabel>
                      <Input placeholder="s3://halogate-uploads/audits/..." {...field} />
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={uploadMutation.isPending}>
                  {uploadMutation.isPending ? "Archiving..." : "Add to Archive"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {assessments?.length === 0 ? (
          <Card className="col-span-full border-dashed py-12 flex flex-col items-center justify-center text-center">
            <History className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <CardTitle className="text-muted-foreground italic">
              No historical reports archived
            </CardTitle>
            <CardDescription className="max-w-[300px] mt-2">
              Archives help Griot's AI identify inherited compliance and missing gaps for faster
              onboarding.
            </CardDescription>
          </Card>
        ) : (
          assessments?.map((assessment) => (
            <Card
              key={assessment.id}
              className="relative overflow-hidden group hover:border-primary/50 transition-colors"
            >
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <Badge variant="outline" className="mb-2 bg-primary/5">
                    {assessment.framework}
                  </Badge>
                  {assessment.analysisStatus === "completed" ? (
                    <Badge
                      variant="secondary"
                      className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-200"
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Analyzed
                    </Badge>
                  ) : assessment.analysisStatus === "processing" ? (
                    <Badge
                      variant="secondary"
                      className="animate-pulse bg-blue-500/10 text-blue-600 border-blue-200"
                    >
                      <Activity className="h-3 w-3 mr-1" />
                      AI Mapping...
                    </Badge>
                  ) : (
                    <Badge
                      variant="secondary"
                      className="bg-muted text-muted-foreground border-muted-foreground/20"
                    >
                      <History className="h-3 w-3 mr-1" />
                      Pending AI Scan
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-base truncate">
                  {assessment.frameworkVersion || "Historical Assessment"}
                </CardTitle>
                <CardDescription className="flex items-center gap-1 text-xs">
                  <Archive className="h-3 w-3" />
                  Assessed: {format(new Date(assessment.assessmentDate), "PPP")}
                </CardDescription>
              </CardHeader>

              <CardContent className="pb-2 space-y-3">
                {assessment.analysisStatus === "completed" && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Gap Readiness</span>
                      <span className="font-medium text-primary">
                        {assessment.compliancePercentage}%
                      </span>
                    </div>
                    <Progress value={Number(assessment.compliancePercentage)} className="h-1.5" />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-[10px] uppercase font-bold tracking-wider text-muted-foreground/80">
                  <div className="bg-muted/30 p-2 rounded flex flex-col gap-1 border border-muted/50">
                    <span>Inherited</span>
                    <span className="text-sm font-mono text-foreground">
                      {assessment.controlsImplemented || 0}
                    </span>
                  </div>
                  <div className="bg-muted/30 p-2 rounded flex flex-col gap-1 border border-muted/50">
                    <span>Missed</span>
                    <span className="text-sm font-mono text-foreground">
                      {assessment.controlsNotImplemented || 0}
                    </span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="pt-2 flex flex-col gap-2">
                {assessment.analysisStatus !== "completed" &&
                assessment.analysisStatus !== "processing" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 border-primary/20 hover:bg-primary/5 text-primary"
                    onClick={() => analyzeMutation.mutate(assessment.id)}
                    disabled={analyzeMutation.isPending}
                  >
                    <Scan className="h-3.5 w-3.5" />
                    AI Gap Analysis
                  </Button>
                ) : (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="default"
                        size="sm"
                        className="w-full gap-2 shadow-sm"
                        onClick={() => setSelectedAssessmentId(assessment.id)}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                        View Gap Report
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                          Gap Analysis Results: {assessment.framework}
                        </DialogTitle>
                        <DialogDescription>
                          AI mapped legacy requirements to current Griot controls. Summary of what
                          was inherited vs. what is missing.
                        </DialogDescription>
                      </DialogHeader>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
                        <Card className="bg-green-50/50 border-green-100">
                          <CardHeader className="p-4 pb-2">
                            <CardTitle className="text-xs uppercase text-green-800">
                              Inherited Controls
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-4 pt-0">
                            <span className="text-2xl font-bold text-green-700">
                              {assessment.controlsImplemented}
                            </span>
                            <p className="text-[10px] text-green-600 mt-1">
                              Successfully mapped to legacy report.
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-blue-50/50 border-blue-100">
                          <CardHeader className="p-4 pb-2">
                            <CardTitle className="text-xs uppercase text-blue-800">
                              Partial Coverage
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-4 pt-0">
                            <span className="text-2xl font-bold text-blue-700">
                              {assessment.controlsPartiallyImplemented}
                            </span>
                            <p className="text-[10px] text-blue-600 mt-1">
                              Found but requires updated evidence.
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-red-50/50 border-red-100">
                          <CardHeader className="p-4 pb-2">
                            <CardTitle className="text-xs uppercase text-red-800">
                              Critical Gaps
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="p-4 pt-0">
                            <span className="text-2xl font-bold text-red-700">
                              {assessment.controlsNotImplemented}
                            </span>
                            <p className="text-[10px] text-red-600 mt-1">
                              No legacy evidence found. Action required.
                            </p>
                          </CardContent>
                        </Card>
                      </div>

                      <Tabs defaultValue="all" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 mb-4">
                          <TabsTrigger value="all">
                            All Controls ({assessment.totalControls})
                          </TabsTrigger>
                          <TabsTrigger value="inherited">
                            Inherited ({assessment.controlsImplemented})
                          </TabsTrigger>
                          <TabsTrigger value="missing">
                            Missing ({assessment.controlsNotImplemented})
                          </TabsTrigger>
                        </TabsList>

                        <div className="bg-primary/5 rounded-xl p-6 border border-primary/20 mb-6 flex items-center justify-between">
                          <div className="space-y-1">
                            <h4 className="text-sm font-bold flex items-center gap-2">
                              <TrendingUp className="h-4 w-4 text-primary" />
                              Posture Improvement Simulation
                            </h4>
                            <p className="text-xs text-muted-foreground max-w-[400px]">
                              Resolving these {assessment.controlsNotImplemented} gaps and
                              harvesting legacy evidence will significantly boost your audit
                              readiness.
                            </p>
                          </div>

                          <div className="flex items-center gap-8">
                            <div className="text-center">
                              <div className="text-[10px] uppercase font-bold text-muted-foreground mb-1">
                                Current Score
                              </div>
                              <div className="text-2xl font-black text-muted-foreground/60">
                                {readiness?.overallScore || 0}%
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-primary/40" />
                            <div className="text-center">
                              <div className="text-[10px] uppercase font-bold text-primary mb-1">
                                Simulated Posture
                              </div>
                              <div className="text-3xl font-black text-primary flex items-center gap-1">
                                {Math.min(98, (readiness?.overallScore || 0) + 12)}%
                                <ArrowUpRight className="h-4 w-4" />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3 mb-6">
                          <Button
                            variant="secondary"
                            className="flex-1 gap-2 bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-200"
                            onClick={() => harvestMutation.mutate(assessment.id)}
                            disabled={harvestMutation.isPending}
                          >
                            <Download className="h-4 w-4" />
                            {harvestMutation.isPending
                              ? "Harvesting..."
                              : "One-Click Evidence Harvesting"}
                          </Button>
                          <Button
                            className="flex-1 gap-2 shadow-lg hover:shadow-primary/20"
                            onClick={() => remediateMutation.mutate(assessment.id)}
                            disabled={remediateMutation.isPending}
                          >
                            <Zap className="h-4 w-4 fill-current" />
                            {remediateMutation.isPending
                              ? "Generating Plan..."
                              : "Bridge Gap: Draft Remediation"}
                          </Button>
                        </div>

                        <TabsContent value="all" className="space-y-2">
                          {(assessment.gapAnalysis as any[])?.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between p-3 rounded-lg border bg-muted/20 text-sm"
                            >
                              <div className="flex flex-col gap-0.5">
                                <span className="font-semibold text-muted-foreground text-[10px] uppercase font-mono">
                                  {item.controlId}
                                </span>
                                <span className="font-medium">{item.controlName}</span>
                                <span className="text-xs text-muted-foreground">
                                  {item.reasoning}
                                </span>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <Badge
                                  variant={
                                    item.status === "implemented"
                                      ? "default"
                                      : item.status === "partial"
                                        ? "secondary"
                                        : "destructive"
                                  }
                                  className={
                                    item.status === "implemented"
                                      ? "bg-green-500 hover:bg-green-600"
                                      : ""
                                  }
                                >
                                  {item.status.replace("_", " ")}
                                </Badge>
                                {item.legacyReference && (
                                  <span className="text-[10px] font-mono opacity-50">
                                    {item.legacyReference}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </TabsContent>
                      </Tabs>
                    </DialogContent>
                  </Dialog>
                )}
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
