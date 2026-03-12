import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  Plus, 
  Search, 
  Brain, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  ChevronDown,
  Building2,
  Calendar,
  Database,
  Shield,
  ClipboardCheck,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import type { AiSystem, AiAssessment, BiasTest, TrainingDataset, AiRiskAssessment, AiGovernancePolicy } from "@shared/schema";
import { insertAiSystemSchema, insertAiAssessmentSchema, insertBiasTestSchema, insertTrainingDatasetSchema, insertAiRiskAssessmentSchema, insertAiGovernancePolicySchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const RISK_CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  unacceptable: { bg: "bg-black dark:bg-zinc-800", text: "text-white" },
  high: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
  limited: { bg: "bg-orange-500/10 dark:bg-orange-500/20", text: "text-orange-700 dark:text-orange-400" },
  minimal: { bg: "bg-green-500/10 dark:bg-green-500/20", text: "text-green-700 dark:text-green-400" },
};

const EU_AI_ACT_REQUIREMENTS: Record<string, { title: string; requirements: string[] }> = {
  high: {
    title: "High-Risk AI System Requirements",
    requirements: [
      "Risk management system established and maintained",
      "Data governance and management practices documented",
      "Technical documentation created and kept up-to-date",
      "Record-keeping and logging capabilities implemented",
      "Transparency and information provision to users",
      "Human oversight measures in place",
      "Accuracy, robustness and cybersecurity ensured",
      "Conformity assessment completed",
      "CE marking affixed (where applicable)",
      "Quality management system implemented",
    ],
  },
  limited: {
    title: "Limited Risk AI System Requirements",
    requirements: [
      "Transparency obligations met (users informed of AI interaction)",
      "Documentation of AI system capabilities and limitations",
      "User information about emotion recognition or biometric categorization (if applicable)",
    ],
  },
  minimal: {
    title: "Minimal Risk AI System Requirements",
    requirements: [
      "Voluntary codes of conduct may be adopted",
      "Basic documentation recommended",
    ],
  },
  unacceptable: {
    title: "Unacceptable Risk - PROHIBITED",
    requirements: [
      "This AI system is prohibited under the EU AI Act",
      "Immediate action required: discontinue use or reclassify if assessment was incorrect",
      "Document justification if system is claimed to be misclassified",
    ],
  },
};

const systemFormSchema = insertAiSystemSchema.extend({
  name: z.string().min(1, "Name is required"),
  purpose: z.string().min(1, "Purpose is required"),
  riskCategory: z.enum(["unacceptable", "high", "limited", "minimal"]),
  aiType: z.enum(["machine_learning", "deep_learning", "nlp", "computer_vision", "generative_ai", "other"]).optional(),
  deploymentStatus: z.enum(["development", "testing", "production", "retired"]).optional(),
  transparencyMeasures: z.string().optional(),
  humanOversight: z.boolean().optional(),
  humanOversightDescription: z.string().optional(),
});

const assessmentFormSchema = insertAiAssessmentSchema.extend({
  assessmentType: z.string().min(1, "Assessment type is required"),
});

const biasTestFormSchema = insertBiasTestSchema.extend({
  testName: z.string().min(1, "Test name is required"),
});

const datasetFormSchema = insertTrainingDatasetSchema.extend({
  name: z.string().min(1, "Dataset name is required"),
});

type SystemFormValues = z.infer<typeof systemFormSchema>;
type AssessmentFormValues = z.infer<typeof assessmentFormSchema>;
type BiasTestFormValues = z.infer<typeof biasTestFormSchema>;
type DatasetFormValues = z.infer<typeof datasetFormSchema>;

function RiskCategoryBadge({ category }: { category: string }) {
  const colors = RISK_CATEGORY_COLORS[category] || RISK_CATEGORY_COLORS.minimal;
  return (
    <Badge 
      variant="outline" 
      className={`${colors.bg} ${colors.text} capitalize border-0`}
      data-testid={`badge-risk-${category}`}
    >
      {category}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string | null | undefined }) {
  const statusValue = status || "active";
  const isActive = statusValue === "active";
  return (
    <Badge 
      variant="outline" 
      className={isActive 
        ? "bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400 border-0" 
        : "bg-muted text-muted-foreground border-0"
      }
      data-testid={`badge-status-${statusValue}`}
    >
      {statusValue}
    </Badge>
  );
}

function PassedBadge({ passed }: { passed: boolean | null | undefined }) {
  if (passed === null || passed === undefined) {
    return <Badge variant="outline" className="border-0 bg-muted text-muted-foreground">Pending</Badge>;
  }
  return passed ? (
    <Badge variant="outline" className="border-0 bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400">
      <CheckCircle2 className="w-3 h-3 mr-1" />
      Passed
    </Badge>
  ) : (
    <Badge variant="outline" className="border-0 bg-red-500/10 dark:bg-red-500/20 text-red-700 dark:text-red-400">
      <XCircle className="w-3 h-3 mr-1" />
      Failed
    </Badge>
  );
}

export default function AIGovernance() {
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState<AiSystem | null>(null);
  const [isAssessmentDialogOpen, setIsAssessmentDialogOpen] = useState(false);
  const [isBiasTestDialogOpen, setIsBiasTestDialogOpen] = useState(false);
  const [isDatasetDialogOpen, setIsDatasetDialogOpen] = useState(false);
  const [complianceChecked, setComplianceChecked] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const { data: systems, isLoading: systemsLoading } = useQuery<AiSystem[]>({
    queryKey: ["/api/ai-governance/systems"],
  });

  const { data: assessments } = useQuery<AiAssessment[]>({
    queryKey: ["/api/ai-governance/systems", selectedSystem?.id, "assessments"],
    enabled: !!selectedSystem,
  });

  const { data: biasTests } = useQuery<BiasTest[]>({
    queryKey: ["/api/ai-governance/systems", selectedSystem?.id, "bias-tests"],
    enabled: !!selectedSystem,
  });

  const { data: datasets } = useQuery<TrainingDataset[]>({
    queryKey: ["/api/ai-governance/systems", selectedSystem?.id, "datasets"],
    enabled: !!selectedSystem,
  });

  const systemForm = useForm<SystemFormValues>({
    resolver: zodResolver(systemFormSchema),
    defaultValues: {
      name: "",
      description: "",
      purpose: "",
      riskCategory: "minimal",
      aiType: "other",
      deploymentStatus: "development",
      vendor: "",
      isThirdParty: false,
      humanOversight: true,
      humanOversightDescription: "",
      transparencyMeasures: "",
    },
  });

  const assessmentForm = useForm<AssessmentFormValues>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: {
      assessmentType: "",
      status: "pending",
      findings: "",
      recommendations: "",
    },
  });

  const biasTestForm = useForm<BiasTestFormValues>({
    resolver: zodResolver(biasTestFormSchema),
    defaultValues: {
      testName: "",
      testType: "",
      protectedAttribute: "",
      disparityScore: "",
      passed: undefined,
      evidence: "",
    },
  });

  const datasetForm = useForm<DatasetFormValues>({
    resolver: zodResolver(datasetFormSchema),
    defaultValues: {
      name: "",
      description: "",
      source: "",
      size: "",
      containsPii: false,
      consentBasis: "",
    },
  });

  const createSystemMutation = useMutation({
    mutationFn: async (data: SystemFormValues) => {
      const payload = {
        ...data,
        dataInputs: data.dataInputs || [],
        dataOutputs: data.dataOutputs || [],
      };
      return apiRequest("POST", "/api/ai-governance/systems", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-governance/systems"] });
      setIsAddDialogOpen(false);
      systemForm.reset();
      toast({
        title: "AI System Registered",
        description: "The AI system has been added to the registry.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to register AI system.",
        variant: "destructive",
      });
    },
  });

  const createAssessmentMutation = useMutation({
    mutationFn: async (data: AssessmentFormValues) => {
      return apiRequest("POST", `/api/ai-governance/systems/${selectedSystem?.id}/assessments`, {
        ...data,
        aiSystemId: selectedSystem?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-governance/systems", selectedSystem?.id, "assessments"] });
      setIsAssessmentDialogOpen(false);
      assessmentForm.reset();
      toast({
        title: "Assessment Created",
        description: "The risk assessment has been created.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create assessment.",
        variant: "destructive",
      });
    },
  });

  const createBiasTestMutation = useMutation({
    mutationFn: async (data: BiasTestFormValues) => {
      return apiRequest("POST", `/api/ai-governance/systems/${selectedSystem?.id}/bias-tests`, {
        ...data,
        aiSystemId: selectedSystem?.id,
        testedAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-governance/systems", selectedSystem?.id, "bias-tests"] });
      setIsBiasTestDialogOpen(false);
      biasTestForm.reset();
      toast({
        title: "Bias Test Added",
        description: "The bias test results have been recorded.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to add bias test.",
        variant: "destructive",
      });
    },
  });

  const createDatasetMutation = useMutation({
    mutationFn: async (data: DatasetFormValues) => {
      return apiRequest("POST", `/api/ai-governance/systems/${selectedSystem?.id}/datasets`, {
        ...data,
        aiSystemId: selectedSystem?.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-governance/systems", selectedSystem?.id, "datasets"] });
      setIsDatasetDialogOpen(false);
      datasetForm.reset();
      toast({
        title: "Dataset Added",
        description: "The training dataset has been added.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to add dataset.",
        variant: "destructive",
      });
    },
  });

  const onSubmitSystem = (data: SystemFormValues) => {
    createSystemMutation.mutate(data);
  };

  const onSubmitAssessment = (data: AssessmentFormValues) => {
    createAssessmentMutation.mutate(data);
  };

  const onSubmitBiasTest = (data: BiasTestFormValues) => {
    createBiasTestMutation.mutate(data);
  };

  const onSubmitDataset = (data: DatasetFormValues) => {
    createDatasetMutation.mutate(data);
  };

  const filteredSystems = systems?.filter(system => {
    const matchesSearch = system.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (system.purpose?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesRisk = riskFilter === "all" || system.riskCategory === riskFilter;
    return matchesSearch && matchesRisk;
  }) || [];

  const getComplianceProgress = (system: AiSystem) => {
    const requirements = EU_AI_ACT_REQUIREMENTS[system.riskCategory || "minimal"]?.requirements || [];
    if (requirements.length === 0) return 100;
    const checkedCount = requirements.filter((_, i) => complianceChecked[`${system.id}-${i}`]).length;
    return Math.round((checkedCount / requirements.length) * 100);
  };

  if (systemsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">AI Governance</h1>
          <p className="text-muted-foreground">
            Manage AI systems, risk assessments, and EU AI Act compliance
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-register-ai-system">
              <Plus className="w-4 h-4 mr-2" />
              Register AI System
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Register AI System</DialogTitle>
              <DialogDescription>
                Add a new AI system to the governance registry
              </DialogDescription>
            </DialogHeader>
            <Form {...systemForm}>
              <form onSubmit={systemForm.handleSubmit(onSubmitSystem)} className="space-y-4">
                <FormField
                  control={systemForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="AI System Name" data-testid="input-system-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={systemForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value || ""} placeholder="Brief description of the AI system" data-testid="input-system-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={systemForm.control}
                  name="purpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Purpose</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value || ""} placeholder="What is the purpose of this AI system?" data-testid="input-system-purpose" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={systemForm.control}
                  name="riskCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Risk Category (EU AI Act)</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || "minimal"}>
                        <FormControl>
                          <SelectTrigger data-testid="select-risk-category">
                            <SelectValue placeholder="Select risk category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="unacceptable">Unacceptable</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="limited">Limited</SelectItem>
                          <SelectItem value="minimal">Minimal</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={systemForm.control}
                    name="vendor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vendor (optional)</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} placeholder="Vendor name" data-testid="input-system-vendor" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={systemForm.control}
                    name="isThirdParty"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-end gap-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value || false}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-is-third-party"
                          />
                        </FormControl>
                        <FormLabel className="font-normal">Is Third Party</FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={systemForm.control}
                    name="aiType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>AI Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "other"}>
                          <FormControl>
                            <SelectTrigger data-testid="select-ai-type">
                              <SelectValue placeholder="Select AI type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="machine_learning">Machine Learning</SelectItem>
                            <SelectItem value="deep_learning">Deep Learning</SelectItem>
                            <SelectItem value="nlp">Natural Language Processing</SelectItem>
                            <SelectItem value="computer_vision">Computer Vision</SelectItem>
                            <SelectItem value="generative_ai">Generative AI</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={systemForm.control}
                    name="deploymentStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deployment Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || "development"}>
                          <FormControl>
                            <SelectTrigger data-testid="select-deployment-status">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="development">Development</SelectItem>
                            <SelectItem value="testing">Testing</SelectItem>
                            <SelectItem value="production">Production</SelectItem>
                            <SelectItem value="retired">Retired</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={systemForm.control}
                  name="humanOversight"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start gap-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value || false}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-human-oversight"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Human Oversight Enabled</FormLabel>
                        <p className="text-sm text-muted-foreground">This AI system has human oversight measures in place</p>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={systemForm.control}
                  name="humanOversightDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Human Oversight Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value || ""} placeholder="Describe human oversight measures in place" data-testid="input-human-oversight-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={systemForm.control}
                  name="transparencyMeasures"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transparency Measures</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value || ""} placeholder="Describe transparency measures (disclosures, explanations, user information)" data-testid="input-transparency-measures" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createSystemMutation.isPending} data-testid="button-submit-system">
                    {createSystemMutation.isPending ? "Registering..." : "Register System"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Dashboard Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total AI Systems</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-systems">{systems?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk Systems</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="text-high-risk-count">
              {systems?.filter(s => s.riskCategory === "high" || s.riskCategory === "unacceptable").length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assessments Due</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="text-assessments-due">
              {systems?.filter(s => s.riskCategory === "high" && !assessments?.length).length || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-compliance-score">
              {systems?.length ? Math.round(systems.reduce((acc, s) => acc + getComplianceProgress(s), 0) / systems.length) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Average EU AI Act compliance</p>
          </CardContent>
        </Card>
      </div>

      {/* EU AI Act Risk Classification Pyramid */}
      <Card>
        <CardHeader>
          <CardTitle>EU AI Act Risk Classification</CardTitle>
          <CardDescription>
            AI systems are classified into four risk categories under the EU AI Act
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-2 py-4">
            {/* Unacceptable Risk - Prohibited */}
            <div 
              className="w-40 h-16 bg-black dark:bg-zinc-800 rounded-t-lg flex flex-col items-center justify-center text-white cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => setRiskFilter(riskFilter === "unacceptable" ? "all" : "unacceptable")}
              data-testid="pyramid-unacceptable"
            >
              <span className="text-xs font-semibold uppercase">Prohibited</span>
              <span className="text-lg font-bold">{systems?.filter(s => s.riskCategory === "unacceptable").length || 0}</span>
            </div>
            {/* High Risk */}
            <div 
              className="w-56 h-16 bg-red-500 flex flex-col items-center justify-center text-white cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => setRiskFilter(riskFilter === "high" ? "all" : "high")}
              data-testid="pyramid-high"
            >
              <span className="text-xs font-semibold uppercase">High Risk</span>
              <span className="text-lg font-bold">{systems?.filter(s => s.riskCategory === "high").length || 0}</span>
            </div>
            {/* Limited Risk */}
            <div 
              className="w-72 h-16 bg-orange-400 flex flex-col items-center justify-center text-white cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => setRiskFilter(riskFilter === "limited" ? "all" : "limited")}
              data-testid="pyramid-limited"
            >
              <span className="text-xs font-semibold uppercase">Limited Risk</span>
              <span className="text-lg font-bold">{systems?.filter(s => s.riskCategory === "limited").length || 0}</span>
            </div>
            {/* Minimal Risk */}
            <div 
              className="w-96 h-16 bg-green-500 rounded-b-lg flex flex-col items-center justify-center text-white cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => setRiskFilter(riskFilter === "minimal" ? "all" : "minimal")}
              data-testid="pyramid-minimal"
            >
              <span className="text-xs font-semibold uppercase">Minimal Risk</span>
              <span className="text-lg font-bold">{systems?.filter(s => s.riskCategory === "minimal").length || 0}</span>
            </div>
          </div>
          <p className="text-center text-sm text-muted-foreground mt-2">
            Click a tier to filter AI systems by risk category
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                AI Systems Registry
              </CardTitle>
              <CardDescription>
                Inventory of all AI systems under governance
              </CardDescription>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search systems..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-systems"
                />
              </div>
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-40" data-testid="select-filter-risk">
                  <SelectValue placeholder="Filter by risk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk Levels</SelectItem>
                  <SelectItem value="unacceptable">Unacceptable</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="limited">Limited</SelectItem>
                  <SelectItem value="minimal">Minimal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredSystems.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Brain className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No AI systems registered yet</p>
              <p className="text-sm">Click "Register AI System" to add your first system</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Risk Category</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Deployment Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSystems.map((system) => (
                  <TableRow 
                    key={system.id} 
                    className="cursor-pointer hover-elevate"
                    onClick={() => setSelectedSystem(system)}
                    data-testid={`row-system-${system.id}`}
                  >
                    <TableCell className="font-medium">{system.name}</TableCell>
                    <TableCell>
                      <RiskCategoryBadge category={system.riskCategory || "minimal"} />
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{system.purpose}</TableCell>
                    <TableCell>
                      {system.isThirdParty ? (
                        <div className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-muted-foreground" />
                          {system.vendor || "Third-party"}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Internal</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {system.deploymentDate ? (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          {format(new Date(system.deploymentDate), "MMM d, yyyy")}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Not deployed</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={system.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Sheet open={!!selectedSystem} onOpenChange={(open) => !open && setSelectedSystem(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {selectedSystem && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  {selectedSystem.name}
                </SheetTitle>
                <SheetDescription>
                  AI System Details and Compliance
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground text-xs">Risk Category</Label>
                    <div className="mt-1">
                      <RiskCategoryBadge category={selectedSystem.riskCategory || "minimal"} />
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Status</Label>
                    <div className="mt-1">
                      <StatusBadge status={selectedSystem.status} />
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Vendor</Label>
                    <p className="mt-1 text-sm">{selectedSystem.vendor || "Internal"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Third Party</Label>
                    <p className="mt-1 text-sm">{selectedSystem.isThirdParty ? "Yes" : "No"}</p>
                  </div>
                </div>

                {selectedSystem.purpose && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Purpose</Label>
                    <p className="mt-1 text-sm">{selectedSystem.purpose}</p>
                  </div>
                )}

                {selectedSystem.humanOversight && (
                  <div>
                    <Label className="text-muted-foreground text-xs">Human Oversight</Label>
                    <p className="mt-1 text-sm">{selectedSystem.humanOversight}</p>
                  </div>
                )}

                <Collapsible defaultOpen>
                  <CollapsibleTrigger className="flex items-center justify-between w-full p-3 bg-muted/50 rounded-md">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4" />
                      <span className="font-medium">EU AI Act Compliance</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {getComplianceProgress(selectedSystem)}%
                      </span>
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-3 space-y-3">
                    <Progress value={getComplianceProgress(selectedSystem)} className="h-2" />
                    <div className="space-y-2">
                      {EU_AI_ACT_REQUIREMENTS[selectedSystem.riskCategory || "minimal"]?.requirements.map((req, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <Checkbox
                            id={`req-${selectedSystem.id}-${i}`}
                            checked={complianceChecked[`${selectedSystem.id}-${i}`] || false}
                            onCheckedChange={(checked) => 
                              setComplianceChecked(prev => ({
                                ...prev,
                                [`${selectedSystem.id}-${i}`]: !!checked
                              }))
                            }
                            data-testid={`checkbox-compliance-${i}`}
                          />
                          <Label 
                            htmlFor={`req-${selectedSystem.id}-${i}`}
                            className="text-sm font-normal leading-tight cursor-pointer"
                          >
                            {req}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>

                <Tabs defaultValue="assessments" className="w-full">
                  <TabsList className="w-full">
                    <TabsTrigger value="assessments" className="flex-1" data-testid="tab-assessments">
                      <ClipboardCheck className="w-4 h-4 mr-1" />
                      Assessments
                    </TabsTrigger>
                    <TabsTrigger value="bias-tests" className="flex-1" data-testid="tab-bias-tests">
                      <AlertTriangle className="w-4 h-4 mr-1" />
                      Bias Tests
                    </TabsTrigger>
                    <TabsTrigger value="datasets" className="flex-1" data-testid="tab-datasets">
                      <Database className="w-4 h-4 mr-1" />
                      Datasets
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="assessments" className="mt-4 space-y-4">
                    <div className="flex justify-end">
                      <Dialog open={isAssessmentDialogOpen} onOpenChange={setIsAssessmentDialogOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" data-testid="button-create-assessment">
                            <Plus className="w-4 h-4 mr-1" />
                            Create Assessment
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Create Risk Assessment</DialogTitle>
                            <DialogDescription>
                              Add a new risk assessment for {selectedSystem.name}
                            </DialogDescription>
                          </DialogHeader>
                          <Form {...assessmentForm}>
                            <form onSubmit={assessmentForm.handleSubmit(onSubmitAssessment)} className="space-y-4">
                              <FormField
                                control={assessmentForm.control}
                                name="assessmentType"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Assessment Type</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                      <FormControl>
                                        <SelectTrigger data-testid="select-assessment-type">
                                          <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="initial">Initial Assessment</SelectItem>
                                        <SelectItem value="periodic">Periodic Review</SelectItem>
                                        <SelectItem value="incident">Incident-Triggered</SelectItem>
                                        <SelectItem value="change">Change Assessment</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={assessmentForm.control}
                                name="riskScore"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Risk Score (0-100)</FormLabel>
                                    <FormControl>
                                      <Input 
                                        type="number" 
                                        min="0" 
                                        max="100"
                                        {...field}
                                        value={field.value || ""}
                                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                        data-testid="input-risk-score"
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={assessmentForm.control}
                                name="findings"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Findings</FormLabel>
                                    <FormControl>
                                      <Textarea {...field} value={field.value || ""} placeholder="Assessment findings" data-testid="input-findings" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={assessmentForm.control}
                                name="recommendations"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Recommendations</FormLabel>
                                    <FormControl>
                                      <Textarea {...field} value={field.value || ""} placeholder="Recommendations" data-testid="input-recommendations" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsAssessmentDialogOpen(false)}>
                                  Cancel
                                </Button>
                                <Button type="submit" disabled={createAssessmentMutation.isPending} data-testid="button-submit-assessment">
                                  {createAssessmentMutation.isPending ? "Creating..." : "Create Assessment"}
                                </Button>
                              </DialogFooter>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>
                    </div>
                    {assessments && assessments.length > 0 ? (
                      <div className="space-y-3">
                        {assessments.map((assessment) => (
                          <Card key={assessment.id} data-testid={`card-assessment-${assessment.id}`}>
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between gap-4 mb-2">
                                <span className="font-medium capitalize">{assessment.assessmentType}</span>
                                <Badge variant="outline" className="capitalize">{assessment.status}</Badge>
                              </div>
                              {assessment.riskScore !== null && (
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-sm text-muted-foreground">Risk Score:</span>
                                  <span className="font-medium">{assessment.riskScore}</span>
                                </div>
                              )}
                              {assessment.findings && (
                                <p className="text-sm text-muted-foreground">{assessment.findings}</p>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-6 text-muted-foreground">No assessments yet</p>
                    )}
                  </TabsContent>

                  <TabsContent value="bias-tests" className="mt-4 space-y-4">
                    <div className="flex justify-end">
                      <Dialog open={isBiasTestDialogOpen} onOpenChange={setIsBiasTestDialogOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" data-testid="button-create-bias-test">
                            <Plus className="w-4 h-4 mr-1" />
                            Create Bias Test
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Create Bias Test</DialogTitle>
                            <DialogDescription>
                              Record bias testing results for {selectedSystem.name}
                            </DialogDescription>
                          </DialogHeader>
                          <Form {...biasTestForm}>
                            <form onSubmit={biasTestForm.handleSubmit(onSubmitBiasTest)} className="space-y-4">
                              <FormField
                                control={biasTestForm.control}
                                name="testName"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Test Name</FormLabel>
                                    <FormControl>
                                      <Input {...field} placeholder="e.g., Gender Bias Test" data-testid="input-test-name" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={biasTestForm.control}
                                name="testType"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Test Type</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value || ""}>
                                      <FormControl>
                                        <SelectTrigger data-testid="select-test-type">
                                          <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="demographic_parity">Demographic Parity</SelectItem>
                                        <SelectItem value="equalized_odds">Equalized Odds</SelectItem>
                                        <SelectItem value="calibration">Calibration</SelectItem>
                                        <SelectItem value="individual_fairness">Individual Fairness</SelectItem>
                                        <SelectItem value="counterfactual">Counterfactual Fairness</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={biasTestForm.control}
                                name="protectedAttribute"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Protected Attribute</FormLabel>
                                    <FormControl>
                                      <Input {...field} value={field.value || ""} placeholder="e.g., gender, race, age" data-testid="input-protected-attribute" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={biasTestForm.control}
                                name="disparityScore"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Disparity Score</FormLabel>
                                    <FormControl>
                                      <Input {...field} value={field.value || ""} placeholder="e.g., 0.85" data-testid="input-disparity-score" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={biasTestForm.control}
                                name="passed"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Result</FormLabel>
                                    <Select 
                                      onValueChange={(v) => field.onChange(v === "true")} 
                                      value={field.value === undefined ? "" : String(field.value)}
                                    >
                                      <FormControl>
                                        <SelectTrigger data-testid="select-passed">
                                          <SelectValue placeholder="Select result" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="true">Passed</SelectItem>
                                        <SelectItem value="false">Failed</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={biasTestForm.control}
                                name="evidence"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Evidence/Notes</FormLabel>
                                    <FormControl>
                                      <Textarea {...field} value={field.value || ""} placeholder="Additional evidence or notes" data-testid="input-evidence" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsBiasTestDialogOpen(false)}>
                                  Cancel
                                </Button>
                                <Button type="submit" disabled={createBiasTestMutation.isPending} data-testid="button-submit-bias-test">
                                  {createBiasTestMutation.isPending ? "Creating..." : "Record Test"}
                                </Button>
                              </DialogFooter>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>
                    </div>
                    {biasTests && biasTests.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Test Name</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Protected Attribute</TableHead>
                            <TableHead>Disparity Score</TableHead>
                            <TableHead>Result</TableHead>
                            <TableHead>Tested Date</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {biasTests.map((test) => (
                            <TableRow key={test.id} data-testid={`row-bias-test-${test.id}`}>
                              <TableCell className="font-medium">{test.testName}</TableCell>
                              <TableCell className="capitalize">{test.testType?.replace(/_/g, " ")}</TableCell>
                              <TableCell>{test.protectedAttribute}</TableCell>
                              <TableCell>{test.disparityScore}</TableCell>
                              <TableCell>
                                <PassedBadge passed={test.passed} />
                              </TableCell>
                              <TableCell>
                                {test.testedAt ? format(new Date(test.testedAt), "MMM d, yyyy") : "-"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-center py-6 text-muted-foreground">No bias tests yet</p>
                    )}
                  </TabsContent>

                  <TabsContent value="datasets" className="mt-4 space-y-4">
                    <div className="flex justify-end">
                      <Dialog open={isDatasetDialogOpen} onOpenChange={setIsDatasetDialogOpen}>
                        <DialogTrigger asChild>
                          <Button size="sm" data-testid="button-create-dataset">
                            <Plus className="w-4 h-4 mr-1" />
                            Add Dataset
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Training Dataset</DialogTitle>
                            <DialogDescription>
                              Track a training dataset used by {selectedSystem.name}
                            </DialogDescription>
                          </DialogHeader>
                          <Form {...datasetForm}>
                            <form onSubmit={datasetForm.handleSubmit(onSubmitDataset)} className="space-y-4">
                              <FormField
                                control={datasetForm.control}
                                name="name"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Dataset Name</FormLabel>
                                    <FormControl>
                                      <Input {...field} placeholder="Dataset name" data-testid="input-dataset-name" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={datasetForm.control}
                                name="source"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Source</FormLabel>
                                    <FormControl>
                                      <Input {...field} value={field.value || ""} placeholder="Data source" data-testid="input-dataset-source" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={datasetForm.control}
                                name="size"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Size</FormLabel>
                                    <FormControl>
                                      <Input {...field} value={field.value || ""} placeholder="e.g., 10GB, 1M records" data-testid="input-dataset-size" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={datasetForm.control}
                                name="containsPii"
                                render={({ field }) => (
                                  <FormItem className="flex flex-row items-center gap-3 space-y-0">
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value || false}
                                        onCheckedChange={field.onChange}
                                        data-testid="checkbox-contains-pii"
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal">Contains PII</FormLabel>
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={datasetForm.control}
                                name="consentBasis"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Consent Basis</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value || ""}>
                                      <FormControl>
                                        <SelectTrigger data-testid="select-consent-basis">
                                          <SelectValue placeholder="Select consent basis" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="explicit_consent">Explicit Consent</SelectItem>
                                        <SelectItem value="legitimate_interest">Legitimate Interest</SelectItem>
                                        <SelectItem value="contractual">Contractual Necessity</SelectItem>
                                        <SelectItem value="legal_obligation">Legal Obligation</SelectItem>
                                        <SelectItem value="public_data">Publicly Available Data</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsDatasetDialogOpen(false)}>
                                  Cancel
                                </Button>
                                <Button type="submit" disabled={createDatasetMutation.isPending} data-testid="button-submit-dataset">
                                  {createDatasetMutation.isPending ? "Adding..." : "Add Dataset"}
                                </Button>
                              </DialogFooter>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>
                    </div>
                    {datasets && datasets.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Source</TableHead>
                            <TableHead>Size</TableHead>
                            <TableHead>Contains PII</TableHead>
                            <TableHead>Consent Basis</TableHead>
                            <TableHead>Last Audit</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {datasets.map((dataset) => (
                            <TableRow key={dataset.id} data-testid={`row-dataset-${dataset.id}`}>
                              <TableCell className="font-medium">{dataset.name}</TableCell>
                              <TableCell>{dataset.source}</TableCell>
                              <TableCell>{dataset.size}</TableCell>
                              <TableCell>
                                {dataset.containsPii ? (
                                  <Badge variant="outline" className="bg-orange-500/10 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400 border-0">
                                    Yes
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="bg-green-500/10 dark:bg-green-500/20 text-green-700 dark:text-green-400 border-0">
                                    No
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="capitalize">{dataset.consentBasis?.replace(/_/g, " ")}</TableCell>
                              <TableCell>
                                {dataset.lastAuditDate ? format(new Date(dataset.lastAuditDate), "MMM d, yyyy") : "-"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-center py-6 text-muted-foreground">No training datasets registered for this agent. Register datasets to track data lineage, monitor for drift, and satisfy AI governance audit requirements.</p>
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* AI Framework Compliance Hub */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-500" />
            AI Framework Compliance Hub
          </CardTitle>
          <CardDescription>Comprehensive resources for AI governance across major frameworks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* EU AI Act */}
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20">EU AI Act</Badge>
              </div>
              <p className="text-sm text-muted-foreground">European Union regulation for AI systems</p>
              <div className="space-y-2">
                <Link href="/controls-library?framework=EU%20AI%20Act">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-euaiact-controls">
                    <ClipboardCheck className="h-4 w-4" />
                    View 40+ Controls
                  </div>
                </Link>
                <Link href="/readiness-paths?framework=eu-ai-act">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-euaiact-readiness">
                    <ArrowRight className="h-4 w-4" />
                    16-Week Readiness Path
                  </div>
                </Link>
                <Link href="/playbooks?filter=eu-ai-act-compliance">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-euaiact-playbook">
                    <ArrowRight className="h-4 w-4" />
                    Compliance Playbook
                  </div>
                </Link>
              </div>
            </div>
            
            {/* NIST AI RMF */}
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Badge className="bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20">NIST AI RMF</Badge>
              </div>
              <p className="text-sm text-muted-foreground">US AI Risk Management Framework</p>
              <div className="space-y-2">
                <Link href="/controls-library?framework=NIST%20AI%20RMF">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-nist-ai-controls">
                    <ClipboardCheck className="h-4 w-4" />
                    View 50 Controls
                  </div>
                </Link>
                <Link href="/readiness-paths?framework=nist-ai-rmf">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-nist-ai-readiness">
                    <ArrowRight className="h-4 w-4" />
                    14-Week Readiness Path
                  </div>
                </Link>
                <Link href="/playbooks?filter=nist-ai-rmf-implementation">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-nist-ai-playbook">
                    <ArrowRight className="h-4 w-4" />
                    Implementation Playbook
                  </div>
                </Link>
              </div>
            </div>
            
            {/* ISO/IEC 42001 */}
            <div className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Badge className="bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20">ISO/IEC 42001</Badge>
              </div>
              <p className="text-sm text-muted-foreground">International AI Management System standard</p>
              <div className="space-y-2">
                <Link href="/controls-library?framework=ISO%2FIEC%2042001">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-iso42001-controls">
                    <ClipboardCheck className="h-4 w-4" />
                    View 45 Controls
                  </div>
                </Link>
                <Link href="/readiness-paths?framework=iso-42001">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-iso42001-readiness">
                    <ArrowRight className="h-4 w-4" />
                    18-Week Readiness Path
                  </div>
                </Link>
                <Link href="/playbooks?filter=iso-42001-certification">
                  <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer" data-testid="link-iso42001-playbook">
                    <ArrowRight className="h-4 w-4" />
                    Certification Playbook
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Related Tools */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Related Tools</CardTitle>
          <CardDescription>Explore connected compliance features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/ai-assistant">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-ai-assistant">
                <div><p className="font-medium">AI Copilot</p><p className="text-sm text-muted-foreground">AI-powered compliance assistance</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/enterprise-controls">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-enterprise-controls">
                <div><p className="font-medium">Enterprise Controls</p><p className="text-sm text-muted-foreground">Manage security and compliance controls</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/maturity-assessment">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-maturity-assessment">
                <div><p className="font-medium">Compliance Analytics</p><p className="text-sm text-muted-foreground">Measure and track compliance maturity</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            <Link href="/regulatory-intelligence">
              <div className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer" data-testid="link-related-regulatory-intelligence">
                <div><p className="font-medium">Regulatory Intelligence</p><p className="text-sm text-muted-foreground">Monitor regulatory changes in real-time</p></div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
