import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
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
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Globe,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Shield,
  ShieldCheck,
  FileCheck,
  Building2,
  Send,
  RefreshCw,
  Scale,
  Lock,
  FileText,
  Users,
} from "lucide-react";
import type { TransferImpactAssessment, InsertTransferImpactAssessment } from "@shared/schema";
import { insertTransferImpactAssessmentSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";

const riskLevelColors: Record<string, { bg: string; text: string; border: string }> = {
  low: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
    border: "border-green-500/30",
  },
  medium: {
    bg: "bg-amber-500/10 dark:bg-amber-500/20",
    text: "text-amber-700 dark:text-amber-400",
    border: "border-amber-500/30",
  },
  high: {
    bg: "bg-orange-500/10 dark:bg-orange-500/20",
    text: "text-orange-700 dark:text-orange-400",
    border: "border-orange-500/30",
  },
  very_high: {
    bg: "bg-red-500/10 dark:bg-red-500/20",
    text: "text-red-700 dark:text-red-400",
    border: "border-red-500/30",
  },
};

const statusColors: Record<string, { bg: string; text: string }> = {
  draft: { bg: "bg-muted", text: "text-muted-foreground" },
  pending_review: {
    bg: "bg-amber-500/10 dark:bg-amber-500/20",
    text: "text-amber-700 dark:text-amber-400",
  },
  approved: {
    bg: "bg-green-500/10 dark:bg-green-500/20",
    text: "text-green-700 dark:text-green-400",
  },
  rejected: { bg: "bg-red-500/10 dark:bg-red-500/20", text: "text-red-700 dark:text-red-400" },
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  pending_review: "Pending Review",
  approved: "Approved",
  rejected: "Rejected",
};

const riskLabels: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  very_high: "Very High",
};

interface TiaReferenceData {
  adequacyDecisions: Array<{
    country: string;
    countryCode: string;
    decisionDate: string;
    decisionReference: string;
    scope: string;
    notes?: string;
    status: string;
  }>;
  countryRiskProfiles: Array<{
    country: string;
    countryCode: string;
    riskLevel: string;
    dataProtectionLaw: boolean;
    lawName?: string;
    independentDPA: boolean;
    dpaName?: string;
    governmentAccessRisk: string;
    massDataCollectionLaws?: string[];
    judicialRemedies: boolean;
    riskFactors?: string[];
    notes?: string;
  }>;
  sccModules: Array<{
    moduleId: string;
    moduleName: string;
    description: string;
    applicableScenarios?: string[];
    keyObligations?: string[];
  }>;
  supplementaryMeasures: Array<{
    measureType: string;
    measureName: string;
    measureDescription: string;
    effectivenessLevel: string;
    implementationGuidance?: string;
    examples?: string[];
  }>;
  assessmentQuestions: Array<{
    step: number;
    stepName: string;
    questionId: string;
    questionText: string;
    questionType: string;
    options?: string[];
    guidance?: string;
    regulatoryReference?: string;
    required: boolean;
  }>;
}

const dataTypeOptions = [
  "Personal identifiers",
  "Contact information",
  "Financial data",
  "Health data",
  "Biometric data",
  "Location data",
  "Online identifiers",
  "Professional data",
  "Behavioral data",
  "Genetic data",
];

function RiskBadge({ risk }: { risk: string }) {
  const colors = riskLevelColors[risk] || riskLevelColors.medium;
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text} ${colors.border}`}
      data-testid={`badge-risk-${risk}`}
    >
      {" "}
      {riskLabels[risk] || risk}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors = statusColors[status] || statusColors.draft;
  return (
    <Badge
      variant="outline"
      className={`${colors.bg} ${colors.text}`}
      data-testid={`badge-status-${status}`}
    >
      {" "}
      {statusLabels[status] || status}
    </Badge>
  );
}

const wizardSteps = [
  { id: 1, title: "Know Your Transfer", description: "Exporter, importer, data types" },
  { id: 2, title: "Transfer Tool", description: "Adequacy decision, SCC module" },
  { id: 3, title: "Third Country Laws", description: "Legal framework assessment" },
  { id: 4, title: "Risk Assessment", description: "Government access risk" },
  { id: 5, title: "Supplementary Measures", description: "Technical, organizational, contractual" },
  { id: 6, title: "Review & Submit", description: "Final review" },
];

const formSchema = insertTransferImpactAssessmentSchema.extend({
  transferName: z.string().min(1, "Transfer name is required"),
  description: z.string().min(1, "Description is required"),
  dataExporter: z.string().min(1, "Data exporter is required"),
  dataImporter: z.string().min(1, "Data importer is required"),
  importerCountry: z.string().min(1, "Importer country is required"),
  dataTypes: z.array(z.string()).min(1, "At least one data type is required"),
  transferMechanism: z.string().min(1, "Transfer mechanism is required"),
  overallRisk: z.string().min(1, "Overall risk level is required"),
});

type FormValues = z.infer<typeof formSchema>;

function TransferImpactAssessmentContent({ showHeader = true }: { showHeader?: boolean }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTia, setEditingTia] = useState<TransferImpactAssessment | null>(null);
  const [viewingTia, setViewingTia] = useState<TransferImpactAssessment | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const { toast } = useToast();

  const {
    data: tias,
    isLoading,
    isError,
  } = useQuery<TransferImpactAssessment[]>({
    queryKey: ["/api/enterprise/transfer-impact-assessments"],
  });

  const {
    data: referenceData,
    isLoading: refDataLoading,
    isError: refDataError,
  } = useQuery<TiaReferenceData>({
    queryKey: ["/api/enterprise/tia-reference"],
  });

  const euAdequacyDecisions = referenceData?.adequacyDecisions || [];
  const countryRiskProfiles = referenceData?.countryRiskProfiles || [];
  const sccModules = referenceData?.sccModules || [];
  const supplementaryMeasures = {
    technical: (referenceData?.supplementaryMeasures || []).filter(
      (m) => m.measureType === "technical",
    ),
    organizational: (referenceData?.supplementaryMeasures || []).filter(
      (m) => m.measureType === "organizational",
    ),
    contractual: (referenceData?.supplementaryMeasures || []).filter(
      (m) => m.measureType === "contractual",
    ),
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      transferName: "",
      dataExporter: "",
      dataImporter: "",
      importerCountry: "",
      dataTypes: [],
      dataVolume: "",
      transferFrequency: "",
      transferMethod: "",
      transferMechanism: "",
      adequacyDecision: false,
      sccType: "",
      supplementaryMeasures: [],
      importerCountryLaws: "",
      governmentAccessRisk: "",
      judicialRemediesAvailable: false,
      overallRisk: "",
      riskMitigations: [],
      residualRisk: "",
      reviewFrequency: "annually",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const response = await apiRequest(
        "POST",
        "/api/enterprise/transfer-impact-assessments",
        data,
      );
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/transfer-impact-assessments"] });
      handleCloseDialog();
      toast({
        title: "TIA Created",
        description: "Transfer Impact Assessment created successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Create TIA",
        description: error.message || "Could not create assessment.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<FormValues> }) => {
      const response = await apiRequest(
        "PATCH",
        `/api/enterprise/transfer-impact-assessments/${id}`,
        data,
      );
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/transfer-impact-assessments"] });
      handleCloseDialog();
      toast({
        title: "TIA Updated",
        description: "Transfer Impact Assessment updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Update TIA",
        description: error.message || "Could not update assessment.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest(
        "DELETE",
        `/api/enterprise/transfer-impact-assessments/${id}`,
      );
      return await response.json().catch(() => ({ success: true }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enterprise/transfer-impact-assessments"] });
      toast({
        title: "TIA Deleted",
        description: "Transfer Impact Assessment deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Delete TIA",
        description: error.message || "Could not delete assessment.",
        variant: "destructive",
      });
    },
  });

  const anchorMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("POST", `/api/audit/tia/${id}/anchor`);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Audit Verification Initiated",
        description: "TIA assessment hash anchored to Bitcoin blockchain for immutability.",
      });
    },
    onError: () => {
      toast({
        title: "Anchoring Failed",
        description: "Failed to anchor TIA record to the blockchain.",
        variant: "destructive",
      });
    },
  });

  const handleCloseDialog = () => {
    setIsCreateDialogOpen(false);
    setEditingTia(null);
    setCurrentStep(1);
    form.reset();
  };

  const handleEdit = (tia: TransferImpactAssessment) => {
    setEditingTia(tia);
    setCurrentStep(1);
    form.reset({
      transferName: tia.transferName,
      description: tia.description,
      dataExporter: tia.dataExporter,
      dataImporter: tia.dataImporter,
      importerCountry: tia.importerCountry,
      dataTypes: tia.dataTypes || [],
      dataVolume: tia.dataVolume || "",
      transferFrequency: tia.transferFrequency || "",
      transferMethod: tia.transferMethod || "",
      transferMechanism: tia.transferMechanism,
      adequacyDecision: tia.adequacyDecision || false,
      sccType: tia.sccType || "",
      supplementaryMeasures: tia.supplementaryMeasures || [],
      importerCountryLaws: tia.importerCountryLaws || "",
      governmentAccessRisk: tia.governmentAccessRisk || "",
      judicialRemediesAvailable: tia.judicialRemediesAvailable || false,
      overallRisk: tia.overallRisk,
      riskMitigations: tia.riskMitigations || [],
      residualRisk: tia.residualRisk || "",
      reviewFrequency: tia.reviewFrequency || "annually",
    });
  };

  const onSubmit = (data: FormValues) => {
    if (editingTia) {
      updateMutation.mutate({ id: editingTia.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const validateStep = (step: number): boolean => {
    const values = form.getValues();
    switch (step) {
      case 1:
        return !!(
          values.transferName &&
          values.description &&
          values.dataExporter &&
          values.dataImporter &&
          values.importerCountry &&
          values.dataTypes?.length
        );
      case 2:
        return !!values.transferMechanism;
      case 3:
        return true;
      case 4:
        return !!values.overallRisk;
      case 5:
        return true;
      case 6:
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 6));
    } else {
      toast({
        title: "Validation Error",
        description: "Please complete all required fields before proceeding",
        variant: "destructive",
      });
    }
  };

  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const filteredTias = tias?.filter(
    (tia) =>
      tia.transferName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tia.dataExporter.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tia.dataImporter.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const stats = {
    total: tias?.length || 0,
    pendingReview: tias?.filter((t) => !t.transferApproved && !t.approvedAt).length || 0,
    approved: tias?.filter((t) => t.transferApproved).length || 0,
    highRisk:
      tias?.filter((t) => t.overallRisk === "high" || t.overallRisk === "very_high").length || 0,
  };

  const renderStepContent = () => {
    if (refDataLoading) {
      return (
        <div className="space-y-4">
          {" "}
          <Skeleton className="h-10 w-full" /> <Skeleton className="h-10 w-full" />{" "}
          <Skeleton className="h-32 w-full" /> <Skeleton className="h-10 w-1/2" />{" "}
        </div>
      );
    }

    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            {" "}
            <div className="grid gap-4 md:grid-cols-2">
              {" "}
              <FormField
                control={form.control}
                name="transferName"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    {" "}
                    <FormLabel>Transfer Name</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="e.g., Customer Data Transfer to US Cloud Provider"
                        {...field}
                        data-testid="input-transfer-name"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    {" "}
                    <FormLabel>Description</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea
                        placeholder="Describe the purpose and nature of the data transfer..."
                        {...field}
                        data-testid="textarea-description"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="dataExporter"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Data Exporter</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Your organization name"
                        {...field}
                        data-testid="input-data-exporter"
                      />{" "}
                    </FormControl>{" "}
                    <FormDescription>The EU-based entity exporting the data</FormDescription>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="dataImporter"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Data Importer</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        placeholder="Third-party organization name"
                        {...field}
                        data-testid="input-data-importer"
                      />{" "}
                    </FormControl>{" "}
                    <FormDescription>The entity receiving the data</FormDescription>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <FormField
                control={form.control}
                name="importerCountry"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Importer Country</FormLabel>{" "}
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      data-testid="select-importer-country"
                    >
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="trigger-importer-country">
                          {" "}
                          <SelectValue placeholder="Select country" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {countryRiskProfiles.map((country) => (
                          <SelectItem
                            key={country.countryCode}
                            value={country.countryCode}
                            data-testid={`option-country-${country.countryCode}`}
                          >
                            {" "}
                            {country.country}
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
                name="transferFrequency"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Transfer Frequency</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="trigger-transfer-frequency">
                          {" "}
                          <SelectValue placeholder="Select frequency" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="one_time">One-time</SelectItem>{" "}
                        <SelectItem value="daily">Daily</SelectItem>{" "}
                        <SelectItem value="weekly">Weekly</SelectItem>{" "}
                        <SelectItem value="continuous">Continuous</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
            </div>{" "}
            <FormField
              control={form.control}
              name="dataTypes"
              render={() => (
                <FormItem>
                  {" "}
                  <FormLabel>Data Types Being Transferred</FormLabel>{" "}
                  <div className="grid grid-cols-2 gap-2">
                    {" "}
                    {dataTypeOptions.map((type) => (
                      <FormField
                        key={type}
                        control={form.control}
                        name="dataTypes"
                        render={({ field }) => (
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            {" "}
                            <FormControl>
                              {" "}
                              <Checkbox
                                checked={field.value?.includes(type)}
                                onCheckedChange={(checked) => {
                                  const current = field.value || [];
                                  if (checked) {
                                    field.onChange([...current, type]);
                                  } else {
                                    field.onChange(current.filter((v) => v !== type));
                                  }
                                }}
                                data-testid={`checkbox-datatype-${type.toLowerCase().replace(/\s+/g, "-")}`}
                              />{" "}
                            </FormControl>{" "}
                            <Label className="text-sm font-normal">{type}</Label>{" "}
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            {" "}
            <div className="p-4 bg-blue-500/10 dark:bg-blue-500/20 rounded-md border border-blue-500/30">
              {" "}
              <h4 className="font-medium text-blue-700 dark:text-blue-400 flex items-center gap-2 mb-2">
                {" "}
                <Globe className="h-4 w-4" /> Adequacy Decision Check
              </h4>{" "}
              <p className="text-sm text-muted-foreground mb-3">
                Check if the destination country has an
              </p>{" "}
              <div className="flex flex-wrap gap-2">
                {" "}
                {euAdequacyDecisions.map((country) => (
                  <Badge
                    key={country.countryCode}
                    variant="outline"
                    className="bg-green-500/10 text-green-700 dark:text-green-400"
                  >
                    {" "}
                    {country.country}
                  </Badge>
                ))}
              </div>{" "}
            </div>{" "}
            <FormField
              control={form.control}
              name="adequacyDecision"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-3 space-y-0 p-4 border rounded-md">
                  {" "}
                  <FormControl>
                    {" "}
                    <Checkbox
                      checked={field.value || false}
                      onCheckedChange={field.onChange}
                      data-testid="checkbox-adequacy-decision"
                    />{" "}
                  </FormControl>{" "}
                  <div>
                    {" "}
                    <FormLabel>Adequacy Decision Applies</FormLabel>{" "}
                    <FormDescription>
                      {" "}
                      The destination country has an EU adequacy decision
                    </FormDescription>{" "}
                  </div>{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="transferMechanism"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Transfer Mechanism</FormLabel>{" "}
                  <Select onValueChange={field.onChange} value={field.value}>
                    {" "}
                    <FormControl>
                      {" "}
                      <SelectTrigger data-testid="trigger-transfer-mechanism">
                        {" "}
                        <SelectValue placeholder="Select transfer mechanism" />{" "}
                      </SelectTrigger>{" "}
                    </FormControl>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="adequacy">Adequacy Decision</SelectItem>{" "}
                      <SelectItem value="scc">Standard Contractual Clauses (SCC)</SelectItem>{" "}
                      <SelectItem value="bcr">Binding Corporate Rules (BCR)</SelectItem>{" "}
                      <SelectItem value="derogation">Derogation (Art. 49)</SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            {form.watch("transferMechanism") === "scc" && (
              <FormField
                control={form.control}
                name="sccType"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>SCC Module</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="trigger-scc-type">
                          {" "}
                          <SelectValue placeholder="Select SCC module" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        {sccModules.map((module) => (
                          <SelectItem key={module.moduleId} value={module.moduleId}>
                            {" "}
                            <div>
                              {" "}
                              <span className="font-medium">{module.moduleName}</span>{" "}
                              <span className="text-muted-foreground ml-2 text-xs">
                                {" "}
                                ({module.description})
                              </span>{" "}
                            </div>{" "}
                          </SelectItem>
                        ))}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            {" "}
            <div className="p-4 bg-amber-500/10 dark:bg-amber-500/20 rounded-md border border-amber-500/30">
              {" "}
              <h4 className="font-medium text-amber-700 dark:text-amber-400 flex items-center gap-2 mb-2">
                {" "}
                <Scale className="h-4 w-4" /> Third Country Legal Assessment
              </h4>{" "}
              <p className="text-sm text-muted-foreground">
                Assess the legal framework of the destination
              </p>{" "}
            </div>{" "}
            <FormField
              control={form.control}
              name="importerCountryLaws"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Legal Framework Assessment</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="Describe the data protection laws, surveillance laws"
                      className="min-h-[120px]"
                      {...field}
                      value={field.value || ""}
                      data-testid="textarea-importer-country-laws"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription>
                    {" "}
                    Consider: Data protection legislation, law enforcement access, national security
                    exceptions, mass surveillance programs
                  </FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="judicialRemediesAvailable"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-3 space-y-0 p-4 border rounded-md">
                  {" "}
                  <FormControl>
                    {" "}
                    <Checkbox
                      checked={field.value || false}
                      onCheckedChange={field.onChange}
                      data-testid="checkbox-judicial-remedies"
                    />{" "}
                  </FormControl>{" "}
                  <div>
                    {" "}
                    <FormLabel>Judicial Remedies Available</FormLabel>{" "}
                    <FormDescription>
                      {" "}
                      Data subjects can seek judicial remedies in the destination country
                    </FormDescription>{" "}
                  </div>{" "}
                </FormItem>
              )}
            />{" "}
            {form.watch("importerCountry") && (
              <div className="p-4 border rounded-md">
                {" "}
                <h4 className="font-medium mb-3">Country Risk Profile</h4>{" "}
                {(() => {
                  const country = countryRiskProfiles.find(
                    (c) => c.countryCode === form.watch("importerCountry"),
                  );
                  if (!country)
                    return <p className="text-muted-foreground text-sm">No profile available</p>;
                  return (
                    <div className="flex items-center gap-4">
                      {" "}
                      <span>{country.country}</span> <RiskBadge risk={country.riskLevel} />{" "}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            {" "}
            <div className="p-4 bg-orange-500/10 dark:bg-orange-500/20 rounded-md border border-orange-500/30">
              {" "}
              <h4 className="font-medium text-orange-700 dark:text-orange-400 flex items-center gap-2 mb-2">
                {" "}
                <AlertTriangle className="h-4 w-4" /> Risk Assessment
              </h4>{" "}
              <p className="text-sm text-muted-foreground">
                Evaluate the overall risk of the transfer
              </p>{" "}
            </div>{" "}
            <FormField
              control={form.control}
              name="governmentAccessRisk"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Government Access Risk</FormLabel>{" "}
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    {" "}
                    <FormControl>
                      {" "}
                      <SelectTrigger data-testid="trigger-government-access-risk">
                        {" "}
                        <SelectValue placeholder="Select risk level" />{" "}
                      </SelectTrigger>{" "}
                    </FormControl>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="low">
                        Low - Limited government access powers
                      </SelectItem>{" "}
                      <SelectItem value="medium">
                        Medium - Some government access provisions
                      </SelectItem>{" "}
                      <SelectItem value="high">
                        High - Extensive government access powers
                      </SelectItem>{" "}
                      <SelectItem value="very_high">
                        Very High - Mass surveillance or unfettered access
                      </SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="overallRisk"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Overall Risk Level</FormLabel>{" "}
                  <Select onValueChange={field.onChange} value={field.value}>
                    {" "}
                    <FormControl>
                      {" "}
                      <SelectTrigger data-testid="trigger-overall-risk">
                        {" "}
                        <SelectValue placeholder="Select overall risk" />{" "}
                      </SelectTrigger>{" "}
                    </FormControl>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="low">
                        Low - Transfer can proceed with standard safeguards
                      </SelectItem>{" "}
                      <SelectItem value="medium">
                        Medium - Additional measures recommended
                      </SelectItem>{" "}
                      <SelectItem value="high">High - Supplementary measures required</SelectItem>{" "}
                      <SelectItem value="very_high">
                        Very High - Transfer may not be permissible
                      </SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
            <FormField
              control={form.control}
              name="riskMitigations"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Risk Factors Identified</FormLabel>{" "}
                  <FormControl>
                    {" "}
                    <Textarea
                      placeholder="List the key risk factors identified in"
                      {...field}
                      value={Array.isArray(field.value) ? field.value.join("\n") : ""}
                      onChange={(e) => field.onChange(e.target.value.split("\n").filter(Boolean))}
                      data-testid="textarea-risk-mitigations"
                    />{" "}
                  </FormControl>{" "}
                  <FormDescription>Enter one risk factor per line</FormDescription>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            {" "}
            <div className="p-4 bg-purple-500/10 dark:bg-purple-500/20 rounded-md border border-purple-500/30">
              {" "}
              <h4 className="font-medium text-purple-700 dark:text-purple-400 flex items-center gap-2 mb-2">
                {" "}
                <Shield className="h-4 w-4" /> Supplementary Measures
              </h4>{" "}
              <p className="text-sm text-muted-foreground">
                Select supplementary measures following EDPB Recommendations
              </p>{" "}
            </div>{" "}
            <div className="space-y-4">
              {" "}
              <div>
                {" "}
                <h4 className="font-medium flex items-center gap-2 mb-3">
                  {" "}
                  <Lock className="h-4 w-4 text-blue-500" /> Technical Measures
                </h4>{" "}
                <div className="grid gap-2">
                  {" "}
                  {supplementaryMeasures.technical.map((measure) => (
                    <FormField
                      key={measure.measureName}
                      control={form.control}
                      name="supplementaryMeasures"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-3 space-y-0 p-3 border rounded-md">
                          {" "}
                          <FormControl>
                            {" "}
                            <Checkbox
                              checked={field.value?.includes(measure.measureName)}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, measure.measureName]);
                                } else {
                                  field.onChange(current.filter((v) => v !== measure.measureName));
                                }
                              }}
                              data-testid={`checkbox-measure-${measure.measureName.toLowerCase().replace(/\s+/g, "-")}`}
                            />{" "}
                          </FormControl>{" "}
                          <div className="flex-1">
                            {" "}
                            <Label className="font-medium">{measure.measureName}</Label>{" "}
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              Effectiveness:{" "}
                              <span className="capitalize">{measure.effectivenessLevel}</span>{" "}
                            </p>{" "}
                          </div>{" "}
                        </FormItem>
                      )}
                    />
                  ))}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <h4 className="font-medium flex items-center gap-2 mb-3">
                  {" "}
                  <Users className="h-4 w-4 text-green-500" /> Organizational Measures
                </h4>{" "}
                <div className="grid gap-2">
                  {" "}
                  {supplementaryMeasures.organizational.map((measure) => (
                    <FormField
                      key={measure.measureName}
                      control={form.control}
                      name="supplementaryMeasures"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-3 space-y-0 p-3 border rounded-md">
                          {" "}
                          <FormControl>
                            {" "}
                            <Checkbox
                              checked={field.value?.includes(measure.measureName)}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, measure.measureName]);
                                } else {
                                  field.onChange(current.filter((v) => v !== measure.measureName));
                                }
                              }}
                              data-testid={`checkbox-measure-${measure.measureName.toLowerCase().replace(/\s+/g, "-")}`}
                            />{" "}
                          </FormControl>{" "}
                          <div className="flex-1">
                            {" "}
                            <Label className="font-medium">{measure.measureName}</Label>{" "}
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              Effectiveness:{" "}
                              <span className="capitalize">{measure.effectivenessLevel}</span>{" "}
                            </p>{" "}
                          </div>{" "}
                        </FormItem>
                      )}
                    />
                  ))}
                </div>{" "}
              </div>{" "}
              <div>
                {" "}
                <h4 className="font-medium flex items-center gap-2 mb-3">
                  {" "}
                  <FileText className="h-4 w-4 text-amber-500" /> Contractual Measures
                </h4>{" "}
                <div className="grid gap-2">
                  {" "}
                  {supplementaryMeasures.contractual.map((measure) => (
                    <FormField
                      key={measure.measureName}
                      control={form.control}
                      name="supplementaryMeasures"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-3 space-y-0 p-3 border rounded-md">
                          {" "}
                          <FormControl>
                            {" "}
                            <Checkbox
                              checked={field.value?.includes(measure.measureName)}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, measure.measureName]);
                                } else {
                                  field.onChange(current.filter((v) => v !== measure.measureName));
                                }
                              }}
                              data-testid={`checkbox-measure-${measure.measureName.toLowerCase().replace(/\s+/g, "-")}`}
                            />{" "}
                          </FormControl>{" "}
                          <div className="flex-1">
                            {" "}
                            <Label className="font-medium">{measure.measureName}</Label>{" "}
                            <p className="text-xs text-muted-foreground">
                              {" "}
                              Effectiveness:{" "}
                              <span className="capitalize">{measure.effectivenessLevel}</span>{" "}
                            </p>{" "}
                          </div>{" "}
                        </FormItem>
                      )}
                    />
                  ))}
                </div>{" "}
              </div>{" "}
            </div>{" "}
            <FormField
              control={form.control}
              name="residualRisk"
              render={({ field }) => (
                <FormItem>
                  {" "}
                  <FormLabel>Residual Risk After Measures</FormLabel>{" "}
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    {" "}
                    <FormControl>
                      {" "}
                      <SelectTrigger data-testid="trigger-residual-risk">
                        {" "}
                        <SelectValue placeholder="Select residual risk level" />{" "}
                      </SelectTrigger>{" "}
                    </FormControl>{" "}
                    <SelectContent>
                      {" "}
                      <SelectItem value="low">
                        Low - Acceptable with measures in place
                      </SelectItem>{" "}
                      <SelectItem value="medium">Medium - Manageable with monitoring</SelectItem>{" "}
                      <SelectItem value="high">High - Requires additional review</SelectItem>{" "}
                      <SelectItem value="unacceptable">
                        Unacceptable - Transfer should not proceed
                      </SelectItem>{" "}
                    </SelectContent>{" "}
                  </Select>{" "}
                  <FormMessage />{" "}
                </FormItem>
              )}
            />{" "}
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            {" "}
            <div className="p-4 bg-green-500/10 dark:bg-green-500/20 rounded-md border border-green-500/30">
              {" "}
              <h4 className="font-medium text-green-700 dark:text-green-400 flex items-center gap-2 mb-2">
                {" "}
                <CheckCircle className="h-4 w-4" /> Review & Submit
              </h4>{" "}
              <p className="text-sm text-muted-foreground">
                Review all the information provided before
              </p>{" "}
            </div>{" "}
            <div className="space-y-4">
              {" "}
              <div className="grid gap-4 md:grid-cols-2">
                {" "}
                <div className="p-4 border rounded-md">
                  {" "}
                  <h5 className="font-medium text-sm text-muted-foreground mb-2">
                    Transfer Details
                  </h5>{" "}
                  <p className="font-medium">{form.watch("transferName") || "—"}</p>{" "}
                  <p className="text-sm text-muted-foreground mt-1">
                    {form.watch("description") || "—"}
                  </p>{" "}
                </div>{" "}
                <div className="p-4 border rounded-md">
                  {" "}
                  <h5 className="font-medium text-sm text-muted-foreground mb-2">Parties</h5>{" "}
                  <p className="text-sm">
                    <span className="text-muted-foreground">Exporter:</span>{" "}
                    {form.watch("dataExporter") || "—"}
                  </p>{" "}
                  <p className="text-sm">
                    <span className="text-muted-foreground">Importer:</span>{" "}
                    {form.watch("dataImporter") || "—"}
                  </p>{" "}
                  <p className="text-sm">
                    <span className="text-muted-foreground">Country:</span>{" "}
                    {form.watch("importerCountry") || "—"}
                  </p>{" "}
                </div>{" "}
                <div className="p-4 border rounded-md">
                  {" "}
                  <h5 className="font-medium text-sm text-muted-foreground mb-2">
                    Transfer Mechanism
                  </h5>{" "}
                  <p className="font-medium capitalize">
                    {form.watch("transferMechanism")?.replace("_", " ") || "—"}
                  </p>{" "}
                  {form.watch("sccType") && (
                    <p className="text-sm text-muted-foreground">
                      {sccModules.find((m) => m.moduleId === form.watch("sccType"))?.moduleName}
                    </p>
                  )}
                </div>{" "}
                <div className="p-4 border rounded-md">
                  {" "}
                  <h5 className="font-medium text-sm text-muted-foreground mb-2">
                    Risk Assessment
                  </h5>{" "}
                  <div className="flex items-center gap-2">
                    {" "}
                    <span className="text-sm">Overall Risk:</span>{" "}
                    {form.watch("overallRisk") && <RiskBadge risk={form.watch("overallRisk")} />}
                  </div>{" "}
                  {form.watch("residualRisk") && (
                    <p className="text-sm mt-1">
                      {" "}
                      <span className="text-muted-foreground">Residual:</span>{" "}
                      {form.watch("residualRisk")}
                    </p>
                  )}
                </div>{" "}
              </div>{" "}
              <div className="p-4 border rounded-md">
                {" "}
                <h5 className="font-medium text-sm text-muted-foreground mb-2">Data Types</h5>{" "}
                <div className="flex flex-wrap gap-1">
                  {" "}
                  {form.watch("dataTypes")?.map((type) => (
                    <Badge key={type} variant="secondary" className="text-xs">
                      {" "}
                      {type}
                    </Badge>
                  ))}
                </div>{" "}
              </div>{" "}
              <div className="p-4 border rounded-md">
                {" "}
                <h5 className="font-medium text-sm text-muted-foreground mb-2">
                  Supplementary Measures
                </h5>{" "}
                <div className="flex flex-wrap gap-1">
                  {" "}
                  {form.watch("supplementaryMeasures")?.map((measureId) => {
                    const allMeasures = [
                      ...supplementaryMeasures.technical,
                      ...supplementaryMeasures.organizational,
                      ...supplementaryMeasures.contractual,
                    ];
                    const measure = allMeasures.find((m) => m.measureName === measureId);
                    return (
                      <Badge key={measureId} variant="outline" className="text-xs">
                        {" "}
                        {measure?.measureName || measureId}
                      </Badge>
                    );
                  })}
                  {(!form.watch("supplementaryMeasures") ||
                    form.watch("supplementaryMeasures")?.length === 0) && (
                    <span className="text-muted-foreground text-sm">No measures selected</span>
                  )}
                </div>{" "}
              </div>{" "}
              <FormField
                control={form.control}
                name="reviewFrequency"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Review Frequency</FormLabel>{" "}
                    <Select onValueChange={field.onChange} value={field.value || "annually"}>
                      {" "}
                      <FormControl>
                        {" "}
                        <SelectTrigger data-testid="trigger-review-frequency">
                          {" "}
                          <SelectValue placeholder="Select review frequency" />{" "}
                        </SelectTrigger>{" "}
                      </FormControl>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="quarterly">Quarterly</SelectItem>{" "}
                        <SelectItem value="semi_annually">Semi-Annually</SelectItem>{" "}
                        <SelectItem value="annually">Annually</SelectItem>{" "}
                        <SelectItem value="biannually">Every 2 Years</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
            </div>{" "}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        {showHeader && (
          <div>
            {" "}
            <h1 className="text-2xl font-bold" data-testid="text-page-title">
              Transfer Impact Assessments
            </h1>{" "}
            <p className="text-muted-foreground">Schrems II compliant assessments</p>{" "}
          </div>
        )}
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-new-tia">
          {" "}
          <Plus className="h-4 w-4 mr-2" /> New TIA
        </Button>{" "}
      </div>{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card data-testid="card-stats-total">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total TIAs</CardTitle>{" "}
            <Globe className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stats-total">
              {stats.total}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stats-pending">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>{" "}
            <Clock className="h-4 w-4 text-amber-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stats-pending">
              {stats.pendingReview}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stats-approved">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stats-approved">
              {stats.approved}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card data-testid="card-stats-high-risk">
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">High Risk</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-orange-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-stats-high-risk">
              {stats.highRisk}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <div className="flex items-center gap-4 flex-wrap">
            {" "}
            <div className="relative flex-1 min-w-[200px]">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search TIAs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />{" "}
            </div>{" "}
          </div>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredTias && filteredTias.length > 0 ? (
            <div className="rounded-md border">
              {" "}
              <Table>
                {" "}
                <TableHeader>
                  {" "}
                  <TableRow>
                    {" "}
                    <TableHead>Reference</TableHead> <TableHead>Transfer Name</TableHead>{" "}
                    <TableHead>Destination</TableHead> <TableHead>Risk Level</TableHead>{" "}
                    <TableHead>Status</TableHead>{" "}
                    <TableHead className="text-right">Actions</TableHead>{" "}
                  </TableRow>{" "}
                </TableHeader>{" "}
                <TableBody>
                  {" "}
                  {filteredTias.map((tia) => (
                    <TableRow key={tia.id} data-testid={`row-tia-${tia.id}`}>
                      {" "}
                      <TableCell
                        className="font-mono text-sm"
                        data-testid={`text-tia-id-${tia.id}`}
                      >
                        {" "}
                        {tia.id.slice(0, 8)}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <div>
                          {" "}
                          <p className="font-medium" data-testid={`text-tia-name-${tia.id}`}>
                            {tia.transferName}
                          </p>{" "}
                          <p className="text-sm text-muted-foreground">
                            {" "}
                            {tia.dataExporter} → {tia.dataImporter}
                          </p>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                      <TableCell data-testid={`text-tia-country-${tia.id}`}>
                        {tia.importerCountry}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <RiskBadge risk={tia.overallRisk} />{" "}
                      </TableCell>{" "}
                      <TableCell>
                        {" "}
                        <StatusBadge
                          status={tia.transferApproved ? "approved" : "pending_review"}
                        />{" "}
                      </TableCell>{" "}
                      <TableCell className="text-right">
                        {" "}
                        <div className="flex items-center justify-end gap-1">
                          {" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setViewingTia(tia)}
                            data-testid={`button-view-${tia.id}`}
                          >
                            {" "}
                            <Eye className="h-4 w-4" />{" "}
                          </Button>{" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(tia)}
                            data-testid={`button-edit-${tia.id}`}
                          >
                            {" "}
                            <Edit className="h-4 w-4" />{" "}
                          </Button>{" "}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(tia.id)}
                            data-testid={`button-delete-${tia.id}`}
                          >
                            {" "}
                            <Trash2 className="h-4 w-4" />{" "}
                          </Button>{" "}
                        </div>{" "}
                      </TableCell>{" "}
                    </TableRow>
                  ))}
                </TableBody>{" "}
              </Table>{" "}
            </div>
          ) : (
            <div className="text-center py-12">
              {" "}
              <Globe className="h-12 w-12 mx-auto text-muted-foreground mb-4" />{" "}
              <h3 className="text-lg font-medium mb-2">No Transfer Impact Assessments</h3>{" "}
              <p className="text-muted-foreground mb-4">Create your first TIA to document</p>{" "}
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                data-testid="button-create-first-tia"
              >
                {" "}
                <Plus className="h-4 w-4 mr-2" /> Create TIA
              </Button>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog
        open={isCreateDialogOpen || !!editingTia}
        onOpenChange={(open) => !open && handleCloseDialog()}
      >
        {" "}
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle data-testid="text-dialog-title">
              {" "}
              {editingTia ? "Edit Transfer Impact Assessment" : "New Transfer Impact Assessment"}
            </DialogTitle>{" "}
            <DialogDescription>
              {" "}
              Complete the 6-step wizard following EDPB Recommendations for Schrems II compliance
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          <div className="mb-6">
            {" "}
            <div className="flex items-center justify-between mb-2">
              {" "}
              {wizardSteps.map((step, index) => (
                <div
                  key={step.id}
                  className={`flex items-center ${index < wizardSteps.length - 1 ? "flex-1" : ""}`}
                >
                  <div
                    className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${currentStep === step.id ? "bg-primary text-primary-foreground" : currentStep > step.id ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"}`}
                    data-testid={`step-indicator-${step.id}`}
                  >
                    {currentStep > step.id ? <CheckCircle className="h-4 w-4" /> : step.id}
                  </div>
                  {index < wizardSteps.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 ${currentStep > step.id ? "bg-green-500" : "bg-muted"}`}
                    />
                  )}
                </div>
              ))}
            </div>{" "}
            <div className="text-center">
              {" "}
              <p className="font-medium">{wizardSteps[currentStep - 1].title}</p>{" "}
              <p className="text-sm text-muted-foreground">
                {wizardSteps[currentStep - 1].description}
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {" "}
              {renderStepContent()}
              <Separator />{" "}
              <div className="flex items-center justify-between">
                {" "}
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                  data-testid="button-previous"
                >
                  {" "}
                  <ArrowLeft className="h-4 w-4 mr-2" /> Previous
                </Button>{" "}
                {currentStep < 6 ? (
                  <Button type="button" onClick={handleNext} data-testid="button-next">
                    {" "}
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />{" "}
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-submit"
                  >
                    {" "}
                    {(createMutation.isPending || updateMutation.isPending) && (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    <Send className="h-4 w-4 mr-2" /> {editingTia ? "Update TIA" : "Submit TIA"}
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <Sheet
        open={!!viewingTia}
        onOpenChange={(open) => {
          if (!open) setViewingTia(null);
        }}
      >
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle data-testid="text-sheet-title">{viewingTia?.transferName}</SheetTitle>
            <SheetDescription>Transfer Impact Assessment Details</SheetDescription>
          </SheetHeader>
          {viewingTia && (
            <div className="mt-6 space-y-6">
              {" "}
              <div className="flex items-center gap-2">
                {" "}
                <RiskBadge risk={viewingTia.overallRisk} />{" "}
                <StatusBadge
                  status={viewingTia.transferApproved ? "approved" : "pending_review"}
                />{" "}
              </div>{" "}
              <div className="space-y-4">
                {" "}
                <div>
                  {" "}
                  <h4 className="text-sm font-medium text-muted-foreground mb-1">
                    Description
                  </h4>{" "}
                  <p className="text-sm">{viewingTia.description}</p>{" "}
                </div>{" "}
                <Separator />{" "}
                <div className="grid gap-4 grid-cols-2">
                  {" "}
                  <div>
                    {" "}
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      Data Exporter
                    </h4>{" "}
                    <p className="text-sm font-medium">{viewingTia.dataExporter}</p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      Data Importer
                    </h4>{" "}
                    <p className="text-sm font-medium">{viewingTia.dataImporter}</p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      Destination Country
                    </h4>{" "}
                    <p className="text-sm font-medium">{viewingTia.importerCountry}</p>{" "}
                  </div>{" "}
                  <div>
                    {" "}
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      Transfer Mechanism
                    </h4>{" "}
                    <p className="text-sm font-medium capitalize">
                      {viewingTia.transferMechanism?.replace("_", " ")}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <Separator />{" "}
                <div>
                  {" "}
                  <h4 className="text-sm font-medium text-muted-foreground mb-2">
                    Data Types
                  </h4>{" "}
                  <div className="flex flex-wrap gap-1">
                    {" "}
                    {viewingTia.dataTypes?.map((type) => (
                      <Badge key={type} variant="secondary" className="text-xs">
                        {" "}
                        {type}
                      </Badge>
                    ))}
                  </div>{" "}
                </div>{" "}
                {viewingTia.supplementaryMeasures &&
                  viewingTia.supplementaryMeasures.length > 0 && (
                    <>
                      {" "}
                      <Separator />{" "}
                      <div>
                        {" "}
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">
                          Supplementary Measures
                        </h4>{" "}
                        <div className="flex flex-wrap gap-1">
                          {" "}
                          {viewingTia.supplementaryMeasures.map((measureId) => {
                            const allMeasures = [
                              ...supplementaryMeasures.technical,
                              ...supplementaryMeasures.organizational,
                              ...supplementaryMeasures.contractual,
                            ];
                            const measure = allMeasures.find((m) => m.measureName === measureId);
                            return (
                              <Badge key={measureId} variant="outline" className="text-xs">
                                {" "}
                                {measure?.measureName || measureId}
                              </Badge>
                            );
                          })}
                        </div>{" "}
                      </div>{" "}
                    </>
                  )}
                {viewingTia.importerCountryLaws && (
                  <>
                    {" "}
                    <Separator />{" "}
                    <div>
                      {" "}
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">
                        Legal Framework Assessment
                      </h4>{" "}
                      <p className="text-sm">{viewingTia.importerCountryLaws}</p>{" "}
                    </div>{" "}
                  </>
                )}
                <Separator />
                <div className="grid gap-4 grid-cols-2">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      Government Access Risk
                    </h4>
                    {viewingTia.governmentAccessRisk && (
                      <RiskBadge risk={viewingTia.governmentAccessRisk} />
                    )}
                  </div>
                </div>
                <Separator />
                <div className="text-sm text-muted-foreground">
                  Created:{" "}
                  {viewingTia.createdAt ? format(new Date(viewingTia.createdAt), "PPP") : "Pending"}
                </div>
              </div>{" "}
              <div className="flex gap-2 pt-4">
                {" "}
                <Button
                  variant="outline"
                  className="flex-1 border-primary/20 hover:bg-primary/5"
                  onClick={() => anchorMutation.mutate(viewingTia.id.toString())}
                  disabled={anchorMutation.isPending}
                  data-testid="button-anchor-tia"
                >
                  {" "}
                  {anchorMutation.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 mr-2 text-primary" />
                  )}{" "}
                  Anchor TIA
                </Button>{" "}
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setViewingTia(null);
                    handleEdit(viewingTia);
                  }}
                  data-testid="button-edit-from-sheet"
                >
                  {" "}
                  <Edit className="h-4 w-4 mr-2" /> Edit
                </Button>{" "}
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setViewingTia(null)}
                  data-testid="button-close-sheet"
                >
                  {" "}
                  Close
                </Button>{" "}
              </div>{" "}
            </div>
          )}
        </SheetContent>{" "}
      </Sheet>{" "}
    </div>
  );
}

export function TransferImpactTab() {
  return <TransferImpactAssessmentContent showHeader={false} />;
}

export default function TransferImpactAssessmentPage() {
  return <TransferImpactAssessmentContent />;
}
