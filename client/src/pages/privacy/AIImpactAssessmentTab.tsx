import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Brain,
  ShieldCheck,
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  Loader2,
  Zap,
  Sparkles,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { cn } from "@/lib/utils";

const aiImpactSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  systemDescription: z.string().min(10, "Description must be at least 10 characters"),
  intendedPurpose: z.string().min(10, "Purpose must be at least 10 characters"),
  riskLevel: z.enum(["minimal", "limited", "high", "unacceptable"]),
  humanOversightMeasures: z.string().optional(),
  biasMitigationMeasures: z.string().optional(),
  dataProvenanceDetails: z.string().optional(),
  transparencyMeasures: z.string().optional(),
  incidentResponsePlan: z.string().optional(),
});

type AIImpactFormValues = z.infer<typeof aiImpactSchema>;

export function AIImpactAssessmentTab() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const {
    data: assessments,
    isLoading,
    isError,
  } = useQuery<any[]>({
    queryKey: ["/api/privacy/ai-impact-assessments"],
  });

  const form = useForm<AIImpactFormValues>({
    resolver: zodResolver(aiImpactSchema),
    defaultValues: {
      name: "",
      systemDescription: "",
      intendedPurpose: "",
      riskLevel: "minimal",
      humanOversightMeasures: "",
      biasMitigationMeasures: "",
      dataProvenanceDetails: "",
      transparencyMeasures: "",
      incidentResponsePlan: "",
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("POST", `/api/privacy/ai-impact-assessments/${id}/analyze`);
      return await response.json();
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["/api/privacy/ai-impact-assessments"], (old: any[]) =>
        old.map((a) => (a.id === updated.id ? updated : a)),
      );
      toast({
        title: "Griot Analysis Complete",
        description: `Regulatory reasoning finished for ${updated.name}.`,
      });
    },
    onError: (err: any) => {
      toast({
        title: "Analysis Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const anchorMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("POST", `/api/audit/ai/${id}/anchor`);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Audit Verification Initiated",
        description: "AI assessment hash anchored to Bitcoin blockchain for immutability.",
      });
    },
    onError: () => {
      toast({
        title: "Anchoring Failed",
        description: "Failed to anchor AI assessment to the blockchain.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (values: AIImpactFormValues) => {
    try {
      await apiRequest("POST", "/api/privacy/ai-impact-assessments", values);
      queryClient.invalidateQueries({ queryKey: ["/api/privacy/ai-impact-assessments"] });
      toast({
        title: "Assessment Created",
        description: "The AI impact assessment has been successfully recorded.",
      });
      setIsDialogOpen(false);
      form.reset();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create assessment.",
        variant: "destructive",
      });
    }
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case "unacceptable":
        return <Badge variant="destructive">Unacceptable Risk</Badge>;
      case "high":
        return (
          <Badge className="bg-orange-500 hover:bg-orange-600 text-white border-transparent">
            High Risk
          </Badge>
        );
      case "limited":
        return (
          <Badge
            variant="secondary"
            className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-transparent"
          >
            Limited Risk
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Minimal Risk
          </Badge>
        );
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "in_review":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "rejected":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <Info className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI Impact Assessments</h2>
          <p className="text-muted-foreground">
            Governance for AI systems in accordance with NIST AI RMF and EU AI Act standards.
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="btn-create-ai-assessment">
              <Plus className="mr-2 h-4 w-4" /> New AI Assessment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create AI Impact Assessment</DialogTitle>
              <DialogDescription>
                Complete the risk assessment for your AI/ML system to ensure compliance.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>AI System Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Customer Support Chatbot V2" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="riskLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Risk Classification (EU AI Act)</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select risk level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="minimal">Minimal Risk</SelectItem>
                            <SelectItem value="limited">Limited Risk</SelectItem>
                            <SelectItem value="high">High Risk</SelectItem>
                            <SelectItem value="unacceptable">Unacceptable Risk</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="systemDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>System Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the architecture and models used..."
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="intendedPurpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Intended Purpose & Use Case</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What is this AI intended to do? Who are the end users?"
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="humanOversightMeasures"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Human Oversight</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe human-in-the-loop measures..." {...field} />
                      </FormControl>
                      <FormDescription>
                        Measures to ensure human intervention and override capabilities.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" data-testid="btn-save-ai-assessment">
                    Save Assessment
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          Array(3)
            .fill(0)
            .map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="h-24 bg-muted/50" />
                <CardContent className="h-32" />
              </Card>
            ))
        ) : assessments?.length === 0 ? (
          <div className="col-span-full py-12 text-center border-2 border-dashed rounded-lg">
            <Brain className="h-12 w-12 mx-auto text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No AI assessments found</h3>
            <p className="text-muted-foreground">
              Get started by creating your first AI risk assessment.
            </p>
          </div>
        ) : (
          assessments?.map((assessment) => (
            <Card
              key={assessment.id}
              className="group overflow-hidden transition-all hover:shadow-lg border-t-2"
              style={{
                borderTopColor:
                  assessment.riskLevel === "high"
                    ? "#f97316"
                    : assessment.riskLevel === "unacceptable"
                      ? "#ef4444"
                      : assessment.riskLevel === "limited"
                        ? "#eab308"
                        : "#22c55e",
              }}
              data-testid={`card-ai-assessment-${assessment.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  {getRiskBadge(assessment.riskLevel)}
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {getStatusIcon(assessment.status)} {assessment.status.replace("_", " ")}
                  </div>
                </div>
                <CardTitle className="mt-3 text-lg">{assessment.name}</CardTitle>
                <CardDescription className="line-clamp-2 text-xs">
                  {assessment.intendedPurpose}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {assessment.griotFindings && assessment.griotFindings.length > 0 && (
                  <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/10 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-red-600 dark:text-red-400">
                      <Zap className="h-3 w-3" /> Griot Analysis Findings
                    </div>
                    <ul className="list-disc list-inside text-[11px] text-muted-foreground space-y-1">
                      {assessment.griotFindings.map((f: string, i: number) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {assessment.remediationPlan && assessment.remediationPlan.length > 0 && (
                  <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/10 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400">
                      <Sparkles className="h-3 w-3" /> Recommended Actions
                    </div>
                    <ul className="list-disc list-inside text-[11px] text-muted-foreground space-y-1">
                      {assessment.remediationPlan.map((p: string, i: number) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center gap-4 py-2 border-t text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" />
                    {assessment.status === "approved" ? "Verified" : "Pending"}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(
                      assessment.lastAssessmentDate || assessment.createdAt,
                    ).toLocaleDateString()}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-[11px] hover:bg-primary/10 hover:text-primary gap-2"
                    onClick={() => analyzeMutation.mutate(assessment.id)}
                    disabled={analyzeMutation.isPending}
                    data-testid={`btn-ai-analyze-${assessment.id}`}
                  >
                    {analyzeMutation.isPending ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Brain className="h-3 w-3" />
                    )}
                    Griot Review
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-[11px] hover:bg-blue-500/10 hover:text-blue-600 gap-2"
                    onClick={() => anchorMutation.mutate(assessment.id)}
                    disabled={anchorMutation.isPending}
                    data-testid={`btn-ai-anchor-${assessment.id}`}
                  >
                    {anchorMutation.isPending ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                    Anchor
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="rounded-xl bg-gradient-to-br from-primary/5 via-transparent to-primary/10 p-6 border border-primary/20 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Brain className="h-24 w-24" />
        </div>
        <div className="flex items-start gap-4 relative z-10">
          <div className="rounded-full bg-primary/10 p-2.5">
            <Info className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h4 className="text-base font-bold text-foreground">Operational AI Governance</h4>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-2xl">
              HALOGATE transforms manual assessments into actionable compliance work. Use{" "}
              <span className="text-primary font-semibold">Griot Review</span> to identify
              architectural gaps, then anchor your results to the blockchain for immutable proof of
              compliance with the **EU AI Act** and **NIST AI RMF**.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
