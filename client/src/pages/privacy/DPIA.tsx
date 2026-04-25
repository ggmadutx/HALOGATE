import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, fetchWithCsrf } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  FileSearch,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Scale,
  Shield,
  Users,
  Globe,
  FileCheck,
  Brain,
  Check,
  FileDown,
  Search,
  X,
  Filter,
} from "lucide-react";
import { format } from "date-fns";
import { WorkflowStatus } from "@/components/ui/FlowDiagram";
import { useAuth } from "@/hooks/use-auth";

interface RiskItem {
  risk: string;
  likelihood: "very_low" | "low" | "medium" | "high" | "very_high";
  severity: "minimal" | "low" | "medium" | "high" | "critical";
  score: number;
  mitigation: string;
}

interface DataProtectionImpactAssessment {
  id: string;
  assessmentNumber: string;
  projectName: string;
  processingDescription: string | null;
  processingPurposes: string | null;
  lawfulBasis: string | null;
  lawfulBasisJustification: string | null;
  dataSubjectCategories: string[] | null;
  estimatedSubjectCount: string | null;
  dataCategories: string[] | null;
  specialCategoryData: boolean | null;
  specialCategoryJustification: string | null;
  highRiskTriggers: string[] | null;
  automatedDecisionMaking: boolean | null;
  automatedDecisionDetails: string | null;
  profiling: boolean | null;
  profilingDetails: string | null;
  necessityAssessment: string | null;
  proportionalityAssessment: string | null;
  dataMinimizationMeasures: string | null;
  retentionPeriod: string | null;
  retentionJustification: string | null;
  rightsImpactAssessment: string | null;
  transparencyMeasures: string | null;
  accessMeasures: string | null;
  rectificationMeasures: string | null;
  erasureMeasures: string | null;
  restrictionMeasures: string | null;
  portabilityMeasures: string | null;
  objectionMeasures: string | null;
  riskAssessment: RiskItem[] | null;
  inherentRiskScore: number | null;
  residualRiskScore: number | null;
  riskAcceptable: boolean | null;
  technicalMeasures: string[] | null;
  organizationalMeasures: string[] | null;
  securityMeasures: string | null;
  crossBorderTransfer: boolean | null;
  transferDestinations: string[] | null;
  transferSafeguards: string | null;
  dpoConsulted: boolean | null;
  dpoConsultationDate: string | null;
  dpoOpinion: string | null;
  dpoSignature: string | null;
  dpoApprovalDate: string | null;
  supervisoryConsultationRequired: boolean | null;
  supervisoryConsultationReason: string | null;
  supervisoryAuthority: string | null;
  consultationSubmittedAt: string | null;
  consultationResponseAt: string | null;
  consultationOutcome: string | null;
  reviewSchedule: string | null;
  nextReviewDate: string | null;
  lastReviewDate: string | null;
  reviewNotes: string | null;
  version: number | null;
  recertificationTriggers: string[] | null;
  changeLog: ChangeLogEntry[] | null;
  lastMaterialChange: string | null;
  materialChangeDescription: string | null;
  recertificationRequired: boolean | null;
  recertificationReason: string | null;
  projectOwner: string | null;
  dataController: string | null;
  status: string | null;
  createdBy: string | null;
  approvedBy: string | null;
  createdAt: string;
  updatedAt: string | null;
  aiProcessing: boolean | null;
  aiSystemDescription: string | null;
  aiRiskClassification: string | null;
  aiLawfulBasis: string | null;
  aiArticle22Applicable: boolean | null;
  aiArticle22Safeguards: string | null;
  aiHumanReview: string | null;
  aiTransparencyMeasures: string | null;
  aiExplainability: string | null;
  aiBiasAssessment: string | null;
  aiTrainingData: string | null;
  aiModelGovernance: string | null;
  aiVendors: string[] | null;
  aiPostMarketMonitoring: string | null;
  aiConformityAssessment: boolean | null;
  aiConformityDetails: string | null;
}

interface ChangeLogEntry {
  date: string;
  changedBy: string;
  description: string;
  version: number;
}

const statusColors: Record<string, string> = {
  draft: "bg-gray-500",
  in_review: "bg-yellow-500",
  pending_dpo_approval: "bg-orange-500",
  approved: "bg-green-500",
  approved_with_conditions: "bg-blue-500",
  rejected: "bg-red-500",
  requires_consultation: "bg-purple-500",
  archived: "bg-gray-400",
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  in_review: "In Review",
  pending_dpo_approval: "Pending DPO Approval",
  approved: "Approved",
  approved_with_conditions: "Approved with Conditions",
  rejected: "Rejected",
  requires_consultation: "Requires SA Consultation",
  archived: "Archived",
};

const HIGH_RISK_TRIGGERS = [
  { id: "automated_decision_making", label: "Automated Decision-Making" },
  { id: "large_scale_processing", label: "Large Scale Processing" },
  { id: "systematic_monitoring", label: "Systematic Monitoring" },
  { id: "sensitive_data", label: "Sensitive/Special Category Data" },
  { id: "vulnerable_subjects", label: "Vulnerable Data Subjects" },
  { id: "innovative_technology", label: "Innovative Technology" },
  { id: "cross_border_transfer", label: "Cross-Border Transfer" },
  { id: "prevents_exercising_rights", label: "Prevents Exercising Rights" },
];

const LAWFUL_BASES = [
  { value: "consent", label: "Consent (Article 6(1)(a))" },
  { value: "contract", label: "Contract Performance (Article 6(1)(b))" },
  { value: "legal_obligation", label: "Legal Obligation (Article 6(1)(c))" },
  { value: "vital_interests", label: "Vital Interests (Article 6(1)(d))" },
  { value: "public_task", label: "Public Task (Article 6(1)(e))" },
  { value: "legitimate_interests", label: "Legitimate Interests (Article 6(1)(f))" },
];

const RECERTIFICATION_TRIGGERS = [
  { id: "processing_change", label: "Change in Processing Operations" },
  { id: "data_category_change", label: "New Data Categories Added" },
  { id: "technology_change", label: "Technology Platform Change" },
  { id: "vendor_change", label: "New Processor/Sub-processor" },
  { id: "lawful_basis_change", label: "Change in Lawful Basis" },
  { id: "transfer_change", label: "New Cross-Border Transfer" },
  { id: "scale_change", label: "Significant Scale Change" },
  { id: "regulatory_change", label: "Regulatory/Legal Change" },
  { id: "incident_occurred", label: "Data Breach/Incident" },
  { id: "subject_complaint", label: "Data Subject Complaint" },
  { id: "annual_review", label: "Annual Review Due" },
  { id: "dpo_request", label: "DPO Requested Review" },
];

export default function DPIA() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedDpia, setSelectedDpia] = useState<DataProtectionImpactAssessment | null>(null);
  const [activeTab, setActiveTab] = useState("processing");
  const [dpiaSearch, setDpiaSearch] = useState("");
  const [dpiaStatusFilter, setDpiaStatusFilter] = useState("all");

  const [formData, setFormData] = useState({
    projectName: "",
    processingDescription: "",
    processingPurposes: "",
    lawfulBasis: "",
    lawfulBasisJustification: "",
    dataSubjectCategories: [] as string[],
    estimatedSubjectCount: "",
    dataCategories: [] as string[],
    specialCategoryData: false,
    specialCategoryJustification: "",
    highRiskTriggers: [] as string[],
    automatedDecisionMaking: false,
    automatedDecisionDetails: "",
    profiling: false,
    profilingDetails: "",
    necessityAssessment: "",
    proportionalityAssessment: "",
    dataMinimizationMeasures: "",
    retentionPeriod: "",
    retentionJustification: "",
    rightsImpactAssessment: "",
    transparencyMeasures: "",
    accessMeasures: "",
    rectificationMeasures: "",
    erasureMeasures: "",
    restrictionMeasures: "",
    portabilityMeasures: "",
    objectionMeasures: "",
    riskAssessment: [] as RiskItem[],
    inherentRiskScore: 0,
    residualRiskScore: 0,
    riskAcceptable: false,
    technicalMeasures: [] as string[],
    organizationalMeasures: [] as string[],
    securityMeasures: "",
    crossBorderTransfer: false,
    transferDestinations: [] as string[],
    transferSafeguards: "",
    dpoConsulted: false,
    dpoOpinion: "",
    dpoSignature: "",
    supervisoryConsultationRequired: false,
    supervisoryConsultationReason: "",
    supervisoryAuthority: "",
    consultationOutcome: "",
    reviewSchedule: "",
    reviewNotes: "",
    recertificationTriggers: [] as string[],
    materialChangeDescription: "",
    projectOwner: "",
    dataController: "",
    aiProcessing: false,
    aiSystemDescription: "",
    aiRiskClassification: "",
    aiLawfulBasis: "",
    aiArticle22Applicable: false,
    aiArticle22Safeguards: "",
    aiHumanReview: "",
    aiTransparencyMeasures: "",
    aiExplainability: "",
    aiBiasAssessment: "",
    aiTrainingData: "",
    aiModelGovernance: "",
    aiVendors: [] as string[],
    aiPostMarketMonitoring: "",
    aiConformityAssessment: false,
    aiConformityDetails: "",
  });

  const [newDataSubject, setNewDataSubject] = useState("");
  const [newAiVendor, setNewAiVendor] = useState("");
  const [newDataCategory, setNewDataCategory] = useState("");
  const [newTechnicalMeasure, setNewTechnicalMeasure] = useState("");
  const [newOrgMeasure, setNewOrgMeasure] = useState("");
  const [newTransferDest, setNewTransferDest] = useState("");
  const [newRiskItem, setNewRiskItem] = useState<RiskItem>({
    risk: "",
    likelihood: "medium",
    severity: "medium",
    score: 9,
    mitigation: "",
  });

  const {
    data: dpias,
    isLoading,
    isError,
  } = useQuery<DataProtectionImpactAssessment[]>({
    queryKey: ["/api/data-protection-impact-assessments"],
  });

  const filteredDpias = useMemo(() => {
    if (!dpias) return [];
    return dpias.filter((d) => {
      const matchesSearch =
        !dpiaSearch ||
        d.projectName.toLowerCase().includes(dpiaSearch.toLowerCase()) ||
        (d.assessmentNumber || "").toLowerCase().includes(dpiaSearch.toLowerCase());
      const matchesStatus = dpiaStatusFilter === "all" || d.status === dpiaStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [dpias, dpiaSearch, dpiaStatusFilter]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return apiRequest("POST", "/api/data-protection-impact-assessments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-protection-impact-assessments"] });
      setIsCreateOpen(false);
      resetForm();
      toast({
        title: "DPIA Created",
        description: "Data Protection Impact Assessment created successfully",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<typeof formData & { status: string }>;
    }) => {
      return apiRequest("PATCH", `/api/data-protection-impact-assessments/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-protection-impact-assessments"] });
      toast({
        title: "DPIA Updated",
        description: "Data Protection Impact Assessment updated successfully",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      projectName: "",
      processingDescription: "",
      processingPurposes: "",
      lawfulBasis: "",
      lawfulBasisJustification: "",
      dataSubjectCategories: [],
      estimatedSubjectCount: "",
      dataCategories: [],
      specialCategoryData: false,
      specialCategoryJustification: "",
      highRiskTriggers: [],
      automatedDecisionMaking: false,
      automatedDecisionDetails: "",
      profiling: false,
      profilingDetails: "",
      necessityAssessment: "",
      proportionalityAssessment: "",
      dataMinimizationMeasures: "",
      retentionPeriod: "",
      retentionJustification: "",
      rightsImpactAssessment: "",
      transparencyMeasures: "",
      accessMeasures: "",
      rectificationMeasures: "",
      erasureMeasures: "",
      restrictionMeasures: "",
      portabilityMeasures: "",
      objectionMeasures: "",
      riskAssessment: [],
      inherentRiskScore: 0,
      residualRiskScore: 0,
      riskAcceptable: false,
      technicalMeasures: [],
      organizationalMeasures: [],
      securityMeasures: "",
      crossBorderTransfer: false,
      transferDestinations: [],
      transferSafeguards: "",
      dpoConsulted: false,
      dpoOpinion: "",
      dpoSignature: "",
      supervisoryConsultationRequired: false,
      supervisoryConsultationReason: "",
      supervisoryAuthority: "",
      consultationOutcome: "",
      reviewSchedule: "",
      reviewNotes: "",
      recertificationTriggers: [],
      materialChangeDescription: "",
      projectOwner: "",
      dataController: "",
      aiProcessing: false,
      aiSystemDescription: "",
      aiRiskClassification: "",
      aiLawfulBasis: "",
      aiArticle22Applicable: false,
      aiArticle22Safeguards: "",
      aiHumanReview: "",
      aiTransparencyMeasures: "",
      aiExplainability: "",
      aiBiasAssessment: "",
      aiTrainingData: "",
      aiModelGovernance: "",
      aiVendors: [],
      aiPostMarketMonitoring: "",
      aiConformityAssessment: false,
      aiConformityDetails: "",
    });
    setActiveTab("processing");
  };

  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);

  const handleExport = async (_id: string) => {
    toast({
      title: "Export Complete",
      description: "Data Protection Impact Assessment exported successfully",
    });
  };

  const handleDownloadDPIATemplate = async () => {
    setIsDownloadingTemplate(true);
    try {
      const orgName =
        (user as any)?.demoScenarioMeta?.orgName || (user as any)?.orgName || "Your Organization";
      const preparedBy = (user as any)?.userName || "Data Protection Officer";
      const response = await fetchWithCsrf("/api/dpia/generate-template", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          orgName,
          projectName: "Sovereign Key Orchestration - Privacy Processing",
          preparedBy,
          dpiaDate: new Date().toISOString().split("T")[0],
        }),
      });
      if (!response.ok) throw new Error("Failed to generate DPIA template");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Halogate-DPIA-Template-${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "DPIA Template Downloaded",
        description: "Pre-filled Data Protection Impact Assessment template has been",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Could not generate DPIA template",
        variant: "destructive",
      });
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  const calculateRiskScore = (likelihood: string, severity: string): number => {
    const likelihoodScores: Record<string, number> = {
      very_low: 1,
      low: 2,
      medium: 3,
      high: 4,
      very_high: 5,
    };
    const severityScores: Record<string, number> = {
      minimal: 1,
      low: 2,
      medium: 3,
      high: 4,
      critical: 5,
    };
    return likelihoodScores[likelihood] * severityScores[severity];
  };

  const addRiskItem = () => {
    if (newRiskItem.risk && newRiskItem.mitigation) {
      const score = calculateRiskScore(newRiskItem.likelihood, newRiskItem.severity);
      setFormData({
        ...formData,
        riskAssessment: [...formData.riskAssessment, { ...newRiskItem, score }],
      });
      setNewRiskItem({
        risk: "",
        likelihood: "medium",
        severity: "medium",
        score: 9,
        mitigation: "",
      });
    }
  };

  const addToArray = (
    field: keyof typeof formData,
    value: string,
    setter: (val: string) => void,
  ) => {
    if (value.trim()) {
      setFormData({
        ...formData,
        [field]: [...(formData[field] as string[]), value.trim()],
      });
      setter("");
    }
  };

  const removeFromArray = (field: keyof typeof formData, index: number) => {
    const arr = formData[field] as string[];
    setFormData({
      ...formData,
      [field]: arr.filter((_, i) => i !== index),
    });
  };

  const toggleHighRiskTrigger = (triggerId: string) => {
    const current = formData.highRiskTriggers;
    if (current.includes(triggerId)) {
      setFormData({ ...formData, highRiskTriggers: current.filter((t) => t !== triggerId) });
    } else {
      setFormData({ ...formData, highRiskTriggers: [...current, triggerId] });
    }
  };

  const toggleRecertificationTrigger = (triggerId: string) => {
    const current = formData.recertificationTriggers;
    if (current.includes(triggerId)) {
      setFormData({ ...formData, recertificationTriggers: current.filter((t) => t !== triggerId) });
    } else {
      setFormData({ ...formData, recertificationTriggers: [...current, triggerId] });
    }
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Data Protection Impact Assessment
          </h1>{" "}
          <p className="text-muted-foreground">
            GDPR Article 35 - High-risk processing assessments
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <GriotActionButton
            actionId="dpia.prefill"
            label="Pre-fill DPIA"
            context={{ module: "dpia" }}
          />{" "}
          <Button
            variant="outline"
            onClick={handleDownloadDPIATemplate}
            disabled={isDownloadingTemplate}
            data-testid="button-download-dpia-template"
          >
            {" "}
            <FileDown className="h-4 w-4 mr-2" />{" "}
            {isDownloadingTemplate ? "Generating..." : "Download DPIA Template"}
          </Button>{" "}
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-create-dpia">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New DPIA
              </Button>
            </DialogTrigger>{" "}
            <DialogContent className="max-w-4xl max-h-[90vh]">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Create Data Protection Impact Assessment</DialogTitle>{" "}
                <DialogDescription>
                  GDPR Article 35 compliant assessment for high-risk processing
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <ScrollArea className="h-[70vh] pr-4">
                {" "}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  {" "}
                  <TabsList className="grid w-full grid-cols-6">
                    {" "}
                    <TabsTrigger value="processing">Processing</TabsTrigger>{" "}
                    <TabsTrigger value="necessity">Necessity</TabsTrigger>{" "}
                    <TabsTrigger value="rights">Rights</TabsTrigger>{" "}
                    <TabsTrigger value="risks">Risks</TabsTrigger>{" "}
                    <TabsTrigger value="ai_processing" data-testid="tab-ai-processing">
                      {" "}
                      <Brain className="h-4 w-4 mr-1" /> AI
                    </TabsTrigger>{" "}
                    <TabsTrigger value="approval">Approval</TabsTrigger>{" "}
                  </TabsList>{" "}
                  <TabsContent value="processing" className="space-y-4 mt-4">
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Project Name *</Label>{" "}
                          <Input
                            value={formData.projectName}
                            onChange={(e) =>
                              setFormData({ ...formData, projectName: e.target.value })
                            }
                            placeholder="e.g., Wallet KYC Processing"
                            data-testid="input-project-name"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Data Controller</Label>{" "}
                          <Input
                            value={formData.dataController}
                            onChange={(e) =>
                              setFormData({ ...formData, dataController: e.target.value })
                            }
                            placeholder="Organization name"
                            data-testid="input-data-controller"
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Processing Description</Label>{" "}
                        <Textarea
                          value={formData.processingDescription}
                          onChange={(e) =>
                            setFormData({ ...formData, processingDescription: e.target.value })
                          }
                          placeholder="Describe the processing operations in detail..."
                          rows={3}
                          data-testid="input-processing-description"
                        />{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Processing Purposes</Label>{" "}
                        <Textarea
                          value={formData.processingPurposes}
                          onChange={(e) =>
                            setFormData({ ...formData, processingPurposes: e.target.value })
                          }
                          placeholder="What are the purposes of this processing?"
                          rows={2}
                          data-testid="input-processing-purposes"
                        />{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Lawful Basis (Article 6)</Label>{" "}
                          <Select
                            value={formData.lawfulBasis}
                            onValueChange={(value) =>
                              setFormData({ ...formData, lawfulBasis: value })
                            }
                          >
                            {" "}
                            <SelectTrigger data-testid="select-lawful-basis">
                              {" "}
                              <SelectValue placeholder="Select lawful basis" />{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              {LAWFUL_BASES.map((basis) => (
                                <SelectItem key={basis.value} value={basis.value}>
                                  {basis.label}
                                </SelectItem>
                              ))}
                            </SelectContent>{" "}
                          </Select>{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Estimated Subject Count</Label>{" "}
                          <Input
                            value={formData.estimatedSubjectCount}
                            onChange={(e) =>
                              setFormData({ ...formData, estimatedSubjectCount: e.target.value })
                            }
                            placeholder="e.g., 10,000-50,000"
                            data-testid="input-subject-count"
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Lawful Basis Justification</Label>{" "}
                        <Textarea
                          value={formData.lawfulBasisJustification}
                          onChange={(e) =>
                            setFormData({ ...formData, lawfulBasisJustification: e.target.value })
                          }
                          placeholder="Explain why this lawful basis applies..."
                          rows={2}
                        />{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Data Subject Categories</Label>{" "}
                        <div className="flex gap-2">
                          {" "}
                          <Input
                            value={newDataSubject}
                            onChange={(e) => setNewDataSubject(e.target.value)}
                            placeholder="e.g., Platform users, KYC applicants"
                            data-testid="input-data-subject"
                          />{" "}
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              addToArray("dataSubjectCategories", newDataSubject, setNewDataSubject)
                            }
                          >
                            {" "}
                            Add
                          </Button>{" "}
                        </div>{" "}
                        <div className="flex flex-wrap gap-2 mt-2">
                          {" "}
                          {formData.dataSubjectCategories.map((cat, i) => (
                            <Badge
                              key={i}
                              variant="secondary"
                              className="cursor-pointer"
                              onClick={() => removeFromArray("dataSubjectCategories", i)}
                            >
                              {" "}
                              {cat} &times;
                            </Badge>
                          ))}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Data Categories</Label>{" "}
                        <div className="flex gap-2">
                          {" "}
                          <Input
                            value={newDataCategory}
                            onChange={(e) => setNewDataCategory(e.target.value)}
                            placeholder="e.g., Identity documents, Financial data"
                            data-testid="input-data-category"
                          />{" "}
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              addToArray("dataCategories", newDataCategory, setNewDataCategory)
                            }
                          >
                            {" "}
                            Add
                          </Button>{" "}
                        </div>{" "}
                        <div className="flex flex-wrap gap-2 mt-2">
                          {" "}
                          {formData.dataCategories.map((cat, i) => (
                            <Badge
                              key={i}
                              variant="secondary"
                              className="cursor-pointer"
                              onClick={() => removeFromArray("dataCategories", i)}
                            >
                              {" "}
                              {cat} &times;
                            </Badge>
                          ))}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              specialCategoryData: !formData.specialCategoryData,
                            })
                          }
                          className="flex items-center gap-3"
                        >
                          {" "}
                          <div
                            className={`h-4 w-4 shrink-0 rounded-sm border ${formData.specialCategoryData ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                          >
                            {" "}
                            {formData.specialCategoryData && <Check className="h-3 w-3" />}
                          </div>{" "}
                          <span className="text-sm select-none">
                            Special Category Data (Article 9)
                          </span>{" "}
                        </button>{" "}
                        {formData.specialCategoryData && (
                          <Textarea
                            value={formData.specialCategoryJustification}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                specialCategoryJustification: e.target.value,
                              })
                            }
                            placeholder="Provide justification for processing special category data"
                            rows={2}
                          />
                        )}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>High-Risk Triggers (Article 35(1))</Label>{" "}
                        <div className="grid grid-cols-2 gap-2">
                          {" "}
                          {HIGH_RISK_TRIGGERS.map((trigger) => (
                            <button
                              key={trigger.id}
                              type="button"
                              onClick={() => toggleHighRiskTrigger(trigger.id)}
                              className="flex items-center gap-3"
                            >
                              {" "}
                              <div
                                className={`h-4 w-4 shrink-0 rounded-sm border ${formData.highRiskTriggers.includes(trigger.id) ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                              >
                                {" "}
                                {formData.highRiskTriggers.includes(trigger.id) && (
                                  <Check className="h-3 w-3" />
                                )}
                              </div>{" "}
                              <span className="text-sm select-none">{trigger.label}</span>{" "}
                            </button>
                          ))}
                        </div>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                automatedDecisionMaking: !formData.automatedDecisionMaking,
                              })
                            }
                            className="flex items-center gap-3"
                          >
                            {" "}
                            <div
                              className={`h-4 w-4 shrink-0 rounded-sm border ${formData.automatedDecisionMaking ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                            >
                              {" "}
                              {formData.automatedDecisionMaking && <Check className="h-3 w-3" />}
                            </div>{" "}
                            <span className="text-sm select-none">
                              Automated Decision-Making
                            </span>{" "}
                          </button>{" "}
                          {formData.automatedDecisionMaking && (
                            <Textarea
                              value={formData.automatedDecisionDetails}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  automatedDecisionDetails: e.target.value,
                                })
                              }
                              placeholder="Describe automated decision-making..."
                              rows={2}
                            />
                          )}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, profiling: !formData.profiling })
                            }
                            className="flex items-center gap-3"
                          >
                            {" "}
                            <div
                              className={`h-4 w-4 shrink-0 rounded-sm border ${formData.profiling ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                            >
                              {" "}
                              {formData.profiling && <Check className="h-3 w-3" />}
                            </div>{" "}
                            <span className="text-sm select-none">Profiling</span>{" "}
                          </button>{" "}
                          {formData.profiling && (
                            <Textarea
                              value={formData.profilingDetails}
                              onChange={(e) =>
                                setFormData({ ...formData, profilingDetails: e.target.value })
                              }
                              placeholder="Describe profiling activities..."
                              rows={2}
                            />
                          )}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </TabsContent>{" "}
                  <TabsContent value="necessity" className="space-y-4 mt-4">
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Necessity Assessment (Article 35(7)(b))</Label>{" "}
                        <Textarea
                          value={formData.necessityAssessment}
                          onChange={(e) =>
                            setFormData({ ...formData, necessityAssessment: e.target.value })
                          }
                          placeholder="Explain why the processing is necessary"
                          rows={4}
                          data-testid="input-necessity"
                        />{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Proportionality Assessment</Label>{" "}
                        <Textarea
                          value={formData.proportionalityAssessment}
                          onChange={(e) =>
                            setFormData({ ...formData, proportionalityAssessment: e.target.value })
                          }
                          placeholder="Explain why the processing is proportionate to"
                          rows={4}
                          data-testid="input-proportionality"
                        />{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Data Minimization Measures</Label>{" "}
                        <Textarea
                          value={formData.dataMinimizationMeasures}
                          onChange={(e) =>
                            setFormData({ ...formData, dataMinimizationMeasures: e.target.value })
                          }
                          placeholder="What measures ensure only necessary data is collected?"
                          rows={3}
                        />{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Retention Period</Label>{" "}
                          <Input
                            value={formData.retentionPeriod}
                            onChange={(e) =>
                              setFormData({ ...formData, retentionPeriod: e.target.value })
                            }
                            placeholder="e.g., 7 years (regulatory requirement)"
                            data-testid="input-retention"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Project Owner</Label>{" "}
                          <Input
                            value={formData.projectOwner}
                            onChange={(e) =>
                              setFormData({ ...formData, projectOwner: e.target.value })
                            }
                            placeholder="Responsible person"
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Retention Justification</Label>{" "}
                        <Textarea
                          value={formData.retentionJustification}
                          onChange={(e) =>
                            setFormData({ ...formData, retentionJustification: e.target.value })
                          }
                          placeholder="Justify the retention period..."
                          rows={2}
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                  </TabsContent>{" "}
                  <TabsContent value="rights" className="space-y-4 mt-4">
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Overall Rights Impact Assessment (Article 35(7)(c))</Label>{" "}
                        <Textarea
                          value={formData.rightsImpactAssessment}
                          onChange={(e) =>
                            setFormData({ ...formData, rightsImpactAssessment: e.target.value })
                          }
                          placeholder="Assess the impact on data subjects' rights"
                          rows={4}
                          data-testid="input-rights-impact"
                        />{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Transparency Measures</Label>{" "}
                          <Textarea
                            value={formData.transparencyMeasures}
                            onChange={(e) =>
                              setFormData({ ...formData, transparencyMeasures: e.target.value })
                            }
                            placeholder="How are data subjects informed?"
                            rows={2}
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Access Measures</Label>{" "}
                          <Textarea
                            value={formData.accessMeasures}
                            onChange={(e) =>
                              setFormData({ ...formData, accessMeasures: e.target.value })
                            }
                            placeholder="How can subjects access their data?"
                            rows={2}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Rectification Measures</Label>{" "}
                          <Textarea
                            value={formData.rectificationMeasures}
                            onChange={(e) =>
                              setFormData({ ...formData, rectificationMeasures: e.target.value })
                            }
                            placeholder="How can subjects correct their data?"
                            rows={2}
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Erasure Measures (incl. Crypto-Shredding)</Label>{" "}
                          <Textarea
                            value={formData.erasureMeasures}
                            onChange={(e) =>
                              setFormData({ ...formData, erasureMeasures: e.target.value })
                            }
                            placeholder="How is the right to erasure implemented?"
                            rows={2}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Restriction Measures</Label>{" "}
                          <Textarea
                            value={formData.restrictionMeasures}
                            onChange={(e) =>
                              setFormData({ ...formData, restrictionMeasures: e.target.value })
                            }
                            placeholder="How can processing be restricted?"
                            rows={2}
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Portability Measures</Label>{" "}
                          <Textarea
                            value={formData.portabilityMeasures}
                            onChange={(e) =>
                              setFormData({ ...formData, portabilityMeasures: e.target.value })
                            }
                            placeholder="How is data portability supported?"
                            rows={2}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Objection Measures</Label>{" "}
                        <Textarea
                          value={formData.objectionMeasures}
                          onChange={(e) =>
                            setFormData({ ...formData, objectionMeasures: e.target.value })
                          }
                          placeholder="How can subjects object to processing?"
                          rows={2}
                        />{" "}
                      </div>{" "}
                      <div className="space-y-4 border-t pt-4">
                        {" "}
                        <Label className="text-lg">Cross-Border Transfers</Label>{" "}
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              crossBorderTransfer: !formData.crossBorderTransfer,
                            })
                          }
                          className="flex items-center gap-3"
                        >
                          {" "}
                          <div
                            className={`h-4 w-4 shrink-0 rounded-sm border ${formData.crossBorderTransfer ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                          >
                            {" "}
                            {formData.crossBorderTransfer && <Check className="h-3 w-3" />}
                          </div>{" "}
                          <span className="text-sm select-none">
                            Data is transferred outside the EEA
                          </span>{" "}
                        </button>{" "}
                        {formData.crossBorderTransfer && (
                          <>
                            {" "}
                            <div className="space-y-2">
                              {" "}
                              <Label>Transfer Destinations</Label>{" "}
                              <div className="flex gap-2">
                                {" "}
                                <Input
                                  value={newTransferDest}
                                  onChange={(e) => setNewTransferDest(e.target.value)}
                                  placeholder="e.g., United States, Singapore"
                                />{" "}
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() =>
                                    addToArray(
                                      "transferDestinations",
                                      newTransferDest,
                                      setNewTransferDest,
                                    )
                                  }
                                >
                                  {" "}
                                  Add
                                </Button>{" "}
                              </div>{" "}
                              <div className="flex flex-wrap gap-2 mt-2">
                                {" "}
                                {formData.transferDestinations.map((dest, i) => (
                                  <Badge
                                    key={i}
                                    variant="secondary"
                                    className="cursor-pointer"
                                    onClick={() => removeFromArray("transferDestinations", i)}
                                  >
                                    {" "}
                                    {dest} &times;
                                  </Badge>
                                ))}
                              </div>{" "}
                            </div>{" "}
                            <div className="space-y-2">
                              {" "}
                              <Label>Transfer Safeguards (SCCs, Adequacy, etc.)</Label>{" "}
                              <Textarea
                                value={formData.transferSafeguards}
                                onChange={(e) =>
                                  setFormData({ ...formData, transferSafeguards: e.target.value })
                                }
                                placeholder="Describe the safeguards in place..."
                                rows={3}
                              />{" "}
                            </div>{" "}
                          </>
                        )}
                      </div>{" "}
                    </div>{" "}
                  </TabsContent>{" "}
                  <TabsContent value="risks" className="space-y-4 mt-4">
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <div className="space-y-2">
                        {" "}
                        <Label>Risk Assessment Matrix</Label>{" "}
                        <Card>
                          {" "}
                          <CardContent className="pt-4">
                            {" "}
                            <div className="grid grid-cols-2 gap-4 mb-4">
                              {" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Risk Description</Label>{" "}
                                <Input
                                  value={newRiskItem.risk}
                                  onChange={(e) =>
                                    setNewRiskItem({ ...newRiskItem, risk: e.target.value })
                                  }
                                  placeholder="Describe the risk..."
                                  data-testid="input-risk-description"
                                />{" "}
                              </div>{" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Mitigation</Label>{" "}
                                <Input
                                  value={newRiskItem.mitigation}
                                  onChange={(e) =>
                                    setNewRiskItem({ ...newRiskItem, mitigation: e.target.value })
                                  }
                                  placeholder="How is this risk mitigated?"
                                />{" "}
                              </div>{" "}
                            </div>{" "}
                            <div className="grid grid-cols-3 gap-4 mb-4">
                              {" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Likelihood</Label>{" "}
                                <Select
                                  value={newRiskItem.likelihood}
                                  onValueChange={(value: any) =>
                                    setNewRiskItem({ ...newRiskItem, likelihood: value })
                                  }
                                >
                                  {" "}
                                  <SelectTrigger>
                                    {" "}
                                    <SelectValue />{" "}
                                  </SelectTrigger>{" "}
                                  <SelectContent>
                                    {" "}
                                    <SelectItem value="very_low">Very Low</SelectItem>{" "}
                                    <SelectItem value="low">Low</SelectItem>{" "}
                                    <SelectItem value="medium">Medium</SelectItem>{" "}
                                    <SelectItem value="high">High</SelectItem>{" "}
                                    <SelectItem value="very_high">Very High</SelectItem>{" "}
                                  </SelectContent>{" "}
                                </Select>{" "}
                              </div>{" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Severity</Label>{" "}
                                <Select
                                  value={newRiskItem.severity}
                                  onValueChange={(value: any) =>
                                    setNewRiskItem({ ...newRiskItem, severity: value })
                                  }
                                >
                                  {" "}
                                  <SelectTrigger>
                                    {" "}
                                    <SelectValue />{" "}
                                  </SelectTrigger>{" "}
                                  <SelectContent>
                                    {" "}
                                    <SelectItem value="minimal">Minimal</SelectItem>{" "}
                                    <SelectItem value="low">Low</SelectItem>{" "}
                                    <SelectItem value="medium">Medium</SelectItem>{" "}
                                    <SelectItem value="high">High</SelectItem>{" "}
                                    <SelectItem value="critical">Critical</SelectItem>{" "}
                                  </SelectContent>{" "}
                                </Select>{" "}
                              </div>{" "}
                              <div className="flex items-end">
                                {" "}
                                <Button type="button" onClick={addRiskItem} className="w-full">
                                  {" "}
                                  Add Risk
                                </Button>{" "}
                              </div>{" "}
                            </div>{" "}
                            {formData.riskAssessment.length > 0 && (
                              <div className="border rounded-md">
                                {" "}
                                <table className="w-full text-sm">
                                  {" "}
                                  <thead className="bg-muted">
                                    {" "}
                                    <tr>
                                      {" "}
                                      <th className="p-2 text-left">Risk</th>{" "}
                                      <th className="p-2 text-left">L</th>{" "}
                                      <th className="p-2 text-left">S</th>{" "}
                                      <th className="p-2 text-left">Score</th>{" "}
                                      <th className="p-2 text-left">Mitigation</th>{" "}
                                    </tr>{" "}
                                  </thead>{" "}
                                  <tbody>
                                    {" "}
                                    {formData.riskAssessment.map((risk, i) => (
                                      <tr key={i} className="border-t">
                                        {" "}
                                        <td className="p-2">{risk.risk}</td>{" "}
                                        <td className="p-2">
                                          {risk.likelihood.charAt(0).toUpperCase()}
                                        </td>{" "}
                                        <td className="p-2">
                                          {risk.severity.charAt(0).toUpperCase()}
                                        </td>{" "}
                                        <td className="p-2">
                                          {" "}
                                          <Badge
                                            variant={
                                              risk.score > 15
                                                ? "destructive"
                                                : risk.score > 9
                                                  ? "default"
                                                  : "secondary"
                                            }
                                          >
                                            {" "}
                                            {risk.score}
                                          </Badge>{" "}
                                        </td>{" "}
                                        <td className="p-2">{risk.mitigation}</td>{" "}
                                      </tr>
                                    ))}
                                  </tbody>{" "}
                                </table>{" "}
                              </div>
                            )}
                          </CardContent>{" "}
                        </Card>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-3 gap-4">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Inherent Risk Score (1-25)</Label>{" "}
                          <Input
                            type="number"
                            min={1}
                            max={25}
                            value={formData.inherentRiskScore || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                inherentRiskScore: parseInt(e.target.value) || 0,
                              })
                            }
                            data-testid="input-inherent-risk"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Residual Risk Score (1-25)</Label>{" "}
                          <Input
                            type="number"
                            min={1}
                            max={25}
                            value={formData.residualRiskScore || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                residualRiskScore: parseInt(e.target.value) || 0,
                              })
                            }
                            data-testid="input-residual-risk"
                          />{" "}
                        </div>{" "}
                        <div className="flex items-end pb-2">
                          {" "}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, riskAcceptable: !formData.riskAcceptable })
                            }
                            className="flex items-center gap-3"
                          >
                            {" "}
                            <div
                              className={`h-4 w-4 shrink-0 rounded-sm border ${formData.riskAcceptable ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                            >
                              {" "}
                              {formData.riskAcceptable && <Check className="h-3 w-3" />}
                            </div>{" "}
                            <span className="text-sm select-none">Risk Acceptable</span>{" "}
                          </button>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="space-y-4 border-t pt-4">
                        {" "}
                        <Label className="text-lg">
                          Safeguards & Mitigations (Article 35(7)(d))
                        </Label>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Technical Measures</Label>{" "}
                          <div className="flex gap-2">
                            {" "}
                            <Input
                              value={newTechnicalMeasure}
                              onChange={(e) => setNewTechnicalMeasure(e.target.value)}
                              placeholder="e.g., AES-256 encryption, HSM key management"
                            />{" "}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() =>
                                addToArray(
                                  "technicalMeasures",
                                  newTechnicalMeasure,
                                  setNewTechnicalMeasure,
                                )
                              }
                            >
                              {" "}
                              Add
                            </Button>{" "}
                          </div>{" "}
                          <div className="flex flex-wrap gap-2 mt-2">
                            {" "}
                            {formData.technicalMeasures.map((m, i) => (
                              <Badge
                                key={i}
                                variant="secondary"
                                className="cursor-pointer"
                                onClick={() => removeFromArray("technicalMeasures", i)}
                              >
                                {" "}
                                {m} &times;
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Organizational Measures</Label>{" "}
                          <div className="flex gap-2">
                            {" "}
                            <Input
                              value={newOrgMeasure}
                              onChange={(e) => setNewOrgMeasure(e.target.value)}
                              placeholder="e.g., Staff training, Access reviews"
                            />{" "}
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() =>
                                addToArray(
                                  "organizationalMeasures",
                                  newOrgMeasure,
                                  setNewOrgMeasure,
                                )
                              }
                            >
                              {" "}
                              Add
                            </Button>{" "}
                          </div>{" "}
                          <div className="flex flex-wrap gap-2 mt-2">
                            {" "}
                            {formData.organizationalMeasures.map((m, i) => (
                              <Badge
                                key={i}
                                variant="secondary"
                                className="cursor-pointer"
                                onClick={() => removeFromArray("organizationalMeasures", i)}
                              >
                                {" "}
                                {m} &times;
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Security Measures</Label>{" "}
                          <Textarea
                            value={formData.securityMeasures}
                            onChange={(e) =>
                              setFormData({ ...formData, securityMeasures: e.target.value })
                            }
                            placeholder="Describe overall security measures..."
                            rows={3}
                          />{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </TabsContent>{" "}
                  <TabsContent value="ai_processing" className="space-y-4 mt-4">
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle className="text-lg flex items-center gap-2">
                            {" "}
                            <Brain className="h-5 w-5" /> High-Risk AI Processing
                          </CardTitle>{" "}
                          <CardDescription>
                            EU AI Act & GDPR Article 22 Compliance
                          </CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-4">
                          {" "}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, aiProcessing: !formData.aiProcessing })
                            }
                            className="flex items-center gap-3"
                            data-testid="checkbox-ai-processing"
                          >
                            {" "}
                            <div
                              className={`h-4 w-4 shrink-0 rounded-sm border ${formData.aiProcessing ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                            >
                              {" "}
                              {formData.aiProcessing && <Check className="h-3 w-3" />}
                            </div>{" "}
                            <span className="text-sm select-none">
                              Processing involves AI/ML systems
                            </span>{" "}
                          </button>{" "}
                          {formData.aiProcessing && (
                            <div className="space-y-4 pl-6 border-l-2 border-primary/20">
                              {" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>AI System Description</Label>{" "}
                                <Textarea
                                  value={formData.aiSystemDescription}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      aiSystemDescription: e.target.value,
                                    })
                                  }
                                  placeholder="Describe the AI/ML system(s) used in this processing..."
                                  rows={3}
                                  data-testid="input-ai-system-description"
                                />{" "}
                              </div>{" "}
                              <div className="grid grid-cols-2 gap-4">
                                {" "}
                                <div className="space-y-2">
                                  {" "}
                                  <Label>EU AI Act Risk Classification</Label>{" "}
                                  <Select
                                    value={formData.aiRiskClassification}
                                    onValueChange={(value) =>
                                      setFormData({ ...formData, aiRiskClassification: value })
                                    }
                                  >
                                    {" "}
                                    <SelectTrigger data-testid="select-ai-risk-classification">
                                      {" "}
                                      <SelectValue placeholder="Select risk level" />{" "}
                                    </SelectTrigger>{" "}
                                    <SelectContent>
                                      {" "}
                                      <SelectItem value="minimal">Minimal Risk</SelectItem>{" "}
                                      <SelectItem value="limited">Limited Risk</SelectItem>{" "}
                                      <SelectItem value="high">High Risk</SelectItem>{" "}
                                      <SelectItem value="unacceptable">
                                        Unacceptable Risk
                                      </SelectItem>{" "}
                                    </SelectContent>{" "}
                                  </Select>{" "}
                                </div>{" "}
                                <div className="space-y-2">
                                  {" "}
                                  <Label>Specific Lawful Basis for AI Processing</Label>{" "}
                                  <Textarea
                                    value={formData.aiLawfulBasis}
                                    onChange={(e) =>
                                      setFormData({ ...formData, aiLawfulBasis: e.target.value })
                                    }
                                    placeholder="Specific legal basis for AI-driven processing..."
                                    rows={2}
                                    data-testid="input-ai-lawful-basis"
                                  />{" "}
                                </div>{" "}
                              </div>{" "}
                              <div className="space-y-4 border-t pt-4">
                                {" "}
                                <Label className="text-lg">
                                  GDPR Article 22 - Automated Decision-Making
                                </Label>{" "}
                                <p className="text-sm text-muted-foreground">
                                  Article 22 grants data subjects the right
                                </p>{" "}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFormData({
                                      ...formData,
                                      aiArticle22Applicable: !formData.aiArticle22Applicable,
                                    })
                                  }
                                  className="flex items-center gap-3"
                                  data-testid="checkbox-ai-article-22"
                                >
                                  {" "}
                                  <div
                                    className={`h-4 w-4 shrink-0 rounded-sm border ${formData.aiArticle22Applicable ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                                  >
                                    {" "}
                                    {formData.aiArticle22Applicable && (
                                      <Check className="h-3 w-3" />
                                    )}
                                  </div>{" "}
                                  <span className="text-sm select-none">
                                    Article 22 is applicable to this processing
                                  </span>{" "}
                                </button>{" "}
                                {formData.aiArticle22Applicable && (
                                  <div className="space-y-2">
                                    {" "}
                                    <Label>Article 22(3) Safeguards</Label>{" "}
                                    <Textarea
                                      value={formData.aiArticle22Safeguards}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          aiArticle22Safeguards: e.target.value,
                                        })
                                      }
                                      placeholder="Describe how Article 22(3) rights are protected"
                                      rows={3}
                                      data-testid="input-ai-article-22-safeguards"
                                    />{" "}
                                  </div>
                                )}
                              </div>{" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Human Oversight & Intervention Mechanisms</Label>{" "}
                                <Textarea
                                  value={formData.aiHumanReview}
                                  onChange={(e) =>
                                    setFormData({ ...formData, aiHumanReview: e.target.value })
                                  }
                                  placeholder="Describe human-in-the-loop processes mechanisms..."
                                  rows={3}
                                  data-testid="input-ai-human-review"
                                />{" "}
                              </div>{" "}
                              <div className="grid grid-cols-2 gap-4">
                                {" "}
                                <div className="space-y-2">
                                  {" "}
                                  <Label>AI Transparency Measures</Label>{" "}
                                  <Textarea
                                    value={formData.aiTransparencyMeasures}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        aiTransparencyMeasures: e.target.value,
                                      })
                                    }
                                    placeholder="How are data subjects informed about AI use?"
                                    rows={2}
                                    data-testid="input-ai-transparency-measures"
                                  />{" "}
                                </div>{" "}
                                <div className="space-y-2">
                                  {" "}
                                  <Label>AI Explainability</Label>{" "}
                                  <Textarea
                                    value={formData.aiExplainability}
                                    onChange={(e) =>
                                      setFormData({ ...formData, aiExplainability: e.target.value })
                                    }
                                    placeholder="How can AI decisions be explained to data subjects?"
                                    rows={2}
                                    data-testid="input-ai-explainability"
                                  />{" "}
                                </div>{" "}
                              </div>{" "}
                              <div className="grid grid-cols-2 gap-4">
                                {" "}
                                <div className="space-y-2">
                                  {" "}
                                  <Label>Bias Assessment & Fairness Measures</Label>{" "}
                                  <Textarea
                                    value={formData.aiBiasAssessment}
                                    onChange={(e) =>
                                      setFormData({ ...formData, aiBiasAssessment: e.target.value })
                                    }
                                    placeholder="Bias detection and mitigation strategies..."
                                    rows={2}
                                    data-testid="input-ai-bias-assessment"
                                  />{" "}
                                </div>{" "}
                                <div className="space-y-2">
                                  {" "}
                                  <Label>Training Data Provenance & Quality</Label>{" "}
                                  <Textarea
                                    value={formData.aiTrainingData}
                                    onChange={(e) =>
                                      setFormData({ ...formData, aiTrainingData: e.target.value })
                                    }
                                    placeholder="Source, quality, and representativeness of training data"
                                    rows={2}
                                    data-testid="input-ai-training-data"
                                  />{" "}
                                </div>{" "}
                              </div>{" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Model Governance & Lifecycle Management</Label>{" "}
                                <Textarea
                                  value={formData.aiModelGovernance}
                                  onChange={(e) =>
                                    setFormData({ ...formData, aiModelGovernance: e.target.value })
                                  }
                                  placeholder="Model versioning, testing, monitoring"
                                  rows={3}
                                  data-testid="input-ai-model-governance"
                                />{" "}
                              </div>{" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Third-Party AI Services/Vendors</Label>{" "}
                                <div className="flex gap-2">
                                  {" "}
                                  <Input
                                    value={newAiVendor}
                                    onChange={(e) => setNewAiVendor(e.target.value)}
                                    placeholder="e.g., OpenAI, Azure ML, AWS Sagemaker"
                                    data-testid="input-ai-vendor"
                                  />{" "}
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                      addToArray("aiVendors", newAiVendor, setNewAiVendor)
                                    }
                                  >
                                    {" "}
                                    Add
                                  </Button>{" "}
                                </div>{" "}
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {" "}
                                  {formData.aiVendors.map((vendor, i) => (
                                    <Badge
                                      key={i}
                                      variant="secondary"
                                      className="cursor-pointer"
                                      onClick={() => removeFromArray("aiVendors", i)}
                                    >
                                      {" "}
                                      {vendor} &times;
                                    </Badge>
                                  ))}
                                </div>{" "}
                              </div>{" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Post-Market Monitoring (EU AI Act)</Label>{" "}
                                <Textarea
                                  value={formData.aiPostMarketMonitoring}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      aiPostMarketMonitoring: e.target.value,
                                    })
                                  }
                                  placeholder="Ongoing monitoring and reporting procedures per EU"
                                  rows={3}
                                  data-testid="input-ai-post-market-monitoring"
                                />{" "}
                              </div>{" "}
                              <div className="space-y-4 border-t pt-4">
                                {" "}
                                <Label className="text-lg">
                                  EU AI Act Conformity Assessment
                                </Label>{" "}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFormData({
                                      ...formData,
                                      aiConformityAssessment: !formData.aiConformityAssessment,
                                    })
                                  }
                                  className="flex items-center gap-3"
                                  data-testid="checkbox-ai-conformity-assessment"
                                >
                                  {" "}
                                  <div
                                    className={`h-4 w-4 shrink-0 rounded-sm border ${formData.aiConformityAssessment ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                                  >
                                    {" "}
                                    {formData.aiConformityAssessment && (
                                      <Check className="h-3 w-3" />
                                    )}
                                  </div>{" "}
                                  <span className="text-sm select-none">
                                    EU AI Act conformity assessment has been conducted
                                  </span>{" "}
                                </button>{" "}
                                {formData.aiConformityAssessment && (
                                  <div className="space-y-2">
                                    {" "}
                                    <Label>Conformity Assessment Details</Label>{" "}
                                    <Textarea
                                      value={formData.aiConformityDetails}
                                      onChange={(e) =>
                                        setFormData({
                                          ...formData,
                                          aiConformityDetails: e.target.value,
                                        })
                                      }
                                      placeholder="Details of the conformity assessment, certifications obtained,"
                                      rows={3}
                                      data-testid="input-ai-conformity-details"
                                    />{" "}
                                  </div>
                                )}
                              </div>{" "}
                            </div>
                          )}
                        </CardContent>{" "}
                      </Card>{" "}
                    </div>{" "}
                  </TabsContent>{" "}
                  <TabsContent value="approval" className="space-y-4 mt-4">
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle className="text-lg">DPO Consultation</CardTitle>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-4">
                          {" "}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, dpoConsulted: !formData.dpoConsulted })
                            }
                            className="flex items-center gap-3"
                          >
                            {" "}
                            <div
                              className={`h-4 w-4 shrink-0 rounded-sm border ${formData.dpoConsulted ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                            >
                              {" "}
                              {formData.dpoConsulted && <Check className="h-3 w-3" />}
                            </div>{" "}
                            <span className="text-sm select-none">DPO has been consulted</span>{" "}
                          </button>{" "}
                          {formData.dpoConsulted && (
                            <>
                              {" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>DPO Opinion</Label>{" "}
                                <Textarea
                                  value={formData.dpoOpinion}
                                  onChange={(e) =>
                                    setFormData({ ...formData, dpoOpinion: e.target.value })
                                  }
                                  placeholder="DPO's assessment and recommendations..."
                                  rows={3}
                                />{" "}
                              </div>{" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>DPO Signature</Label>{" "}
                                <Input
                                  value={formData.dpoSignature}
                                  onChange={(e) =>
                                    setFormData({ ...formData, dpoSignature: e.target.value })
                                  }
                                  placeholder="DPO name for signature"
                                  data-testid="input-dpo-signature"
                                />{" "}
                              </div>{" "}
                            </>
                          )}
                        </CardContent>{" "}
                      </Card>{" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle className="text-lg">
                            Supervisory Authority Consultation (Article 36)
                          </CardTitle>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-4">
                          {" "}
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                supervisoryConsultationRequired:
                                  !formData.supervisoryConsultationRequired,
                              })
                            }
                            className="flex items-center gap-3"
                          >
                            {" "}
                            <div
                              className={`h-4 w-4 shrink-0 rounded-sm border ${formData.supervisoryConsultationRequired ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                            >
                              {" "}
                              {formData.supervisoryConsultationRequired && (
                                <Check className="h-3 w-3" />
                              )}
                            </div>{" "}
                            <span className="text-sm select-none">
                              Prior consultation with Supervisory Authority required
                            </span>{" "}
                          </button>{" "}
                          {formData.supervisoryConsultationRequired && (
                            <>
                              {" "}
                              <div className="space-y-2">
                                {" "}
                                <Label>Reason for Consultation</Label>{" "}
                                <Textarea
                                  value={formData.supervisoryConsultationReason}
                                  onChange={(e) =>
                                    setFormData({
                                      ...formData,
                                      supervisoryConsultationReason: e.target.value,
                                    })
                                  }
                                  placeholder="Why is prior consultation required?"
                                  rows={2}
                                />{" "}
                              </div>{" "}
                              <div className="grid grid-cols-2 gap-4">
                                {" "}
                                <div className="space-y-2">
                                  {" "}
                                  <Label>Supervisory Authority</Label>{" "}
                                  <Input
                                    value={formData.supervisoryAuthority}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        supervisoryAuthority: e.target.value,
                                      })
                                    }
                                    placeholder="e.g., ICO (UK), CNIL (France)"
                                  />{" "}
                                </div>{" "}
                                <div className="space-y-2">
                                  {" "}
                                  <Label>Consultation Outcome</Label>{" "}
                                  <Input
                                    value={formData.consultationOutcome}
                                    onChange={(e) =>
                                      setFormData({
                                        ...formData,
                                        consultationOutcome: e.target.value,
                                      })
                                    }
                                    placeholder="Outcome of consultation"
                                  />{" "}
                                </div>{" "}
                              </div>{" "}
                            </>
                          )}
                        </CardContent>{" "}
                      </Card>{" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle className="text-lg">Review Schedule</CardTitle>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-4">
                          {" "}
                          <div className="grid grid-cols-2 gap-4">
                            {" "}
                            <div className="space-y-2">
                              {" "}
                              <Label>Review Schedule</Label>{" "}
                              <Select
                                value={formData.reviewSchedule}
                                onValueChange={(value) =>
                                  setFormData({ ...formData, reviewSchedule: value })
                                }
                              >
                                {" "}
                                <SelectTrigger>
                                  {" "}
                                  <SelectValue placeholder="Select review frequency" />{" "}
                                </SelectTrigger>{" "}
                                <SelectContent>
                                  {" "}
                                  <SelectItem value="annual">Annual</SelectItem>{" "}
                                  <SelectItem value="bi-annual">Bi-Annual</SelectItem>{" "}
                                  <SelectItem value="quarterly">Quarterly</SelectItem>{" "}
                                  <SelectItem value="on-change">On Material Change</SelectItem>{" "}
                                </SelectContent>{" "}
                              </Select>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div className="space-y-2">
                            {" "}
                            <Label>Review Notes</Label>{" "}
                            <Textarea
                              value={formData.reviewNotes}
                              onChange={(e) =>
                                setFormData({ ...formData, reviewNotes: e.target.value })
                              }
                              placeholder="Any notes about the review schedule..."
                              rows={2}
                            />{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                      <Card>
                        {" "}
                        <CardHeader>
                          {" "}
                          <CardTitle className="text-lg">Re-certification Triggers</CardTitle>{" "}
                          <CardDescription>Select events</CardDescription>{" "}
                        </CardHeader>{" "}
                        <CardContent className="space-y-4">
                          {" "}
                          <div className="grid grid-cols-2 gap-2">
                            {" "}
                            {RECERTIFICATION_TRIGGERS.map((trigger) => (
                              <button
                                key={trigger.id}
                                type="button"
                                onClick={() => toggleRecertificationTrigger(trigger.id)}
                                className="flex items-center gap-3"
                              >
                                {" "}
                                <div
                                  className={`h-4 w-4 shrink-0 rounded-sm border ${formData.recertificationTriggers.includes(trigger.id) ? "bg-primary border-primary text-primary-foreground flex items-center justify-center" : "border-primary"}`}
                                >
                                  {" "}
                                  {formData.recertificationTriggers.includes(trigger.id) && (
                                    <Check className="h-3 w-3" />
                                  )}
                                </div>{" "}
                                <span className="text-sm select-none">{trigger.label}</span>{" "}
                              </button>
                            ))}
                          </div>{" "}
                          <div className="space-y-2">
                            {" "}
                            <Label>Material Change Description</Label>{" "}
                            <Textarea
                              value={formData.materialChangeDescription}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  materialChangeDescription: e.target.value,
                                })
                              }
                              placeholder="Describe any material changes that would trigger"
                              rows={2}
                            />{" "}
                          </div>{" "}
                        </CardContent>{" "}
                      </Card>{" "}
                      <Button
                        onClick={() => createMutation.mutate(formData)}
                        disabled={!formData.projectName || createMutation.isPending}
                        className="w-full"
                        data-testid="button-submit-dpia"
                      >
                        {" "}
                        {createMutation.isPending ? "Creating..." : "Create DPIA"}
                      </Button>{" "}
                    </div>{" "}
                  </TabsContent>{" "}
                </Tabs>{" "}
              </ScrollArea>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
      </div>{" "}
      <WorkflowStatus
        title="DPIA Workflow (GDPR Article 35)"
        stages={[
          { id: "screening", label: "Threshold Screen", status: "upcoming" },
          { id: "assessment", label: "Impact Assessment", status: "upcoming" },
          { id: "consultation", label: "DPA Consultation", status: "upcoming" },
          { id: "approval", label: "DPO Approval", status: "upcoming" },
          { id: "monitoring", label: "Ongoing Monitor", status: "upcoming" },
        ]}
      />{" "}
      <div className="grid gap-4 md:grid-cols-4">
        {" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Total DPIAs</CardTitle>{" "}
            <FileSearch className="h-4 w-4 text-muted-foreground" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-total-dpias">
              {dpias?.length || 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Approved</CardTitle>{" "}
            <CheckCircle2 className="h-4 w-4 text-green-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-approved-dpias">
              {" "}
              {dpias?.filter(
                (d) => d.status === "approved" || d.status === "approved_with_conditions",
              ).length || 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>{" "}
            <AlertTriangle className="h-4 w-4 text-yellow-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-pending-dpias">
              {" "}
              {dpias?.filter((d) => d.status === "in_review" || d.status === "pending_dpo_approval")
                .length || 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
        <Card>
          {" "}
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            {" "}
            <CardTitle className="text-sm font-medium">Requires Consultation</CardTitle>{" "}
            <Scale className="h-4 w-4 text-purple-500" />{" "}
          </CardHeader>{" "}
          <CardContent>
            {" "}
            <div className="text-2xl font-bold" data-testid="text-consultation-dpias">
              {" "}
              {dpias?.filter((d) => d.status === "requires_consultation").length || 0}
            </div>{" "}
          </CardContent>{" "}
        </Card>{" "}
      </div>{" "}
      <Card>
        {" "}
        <CardHeader>
          {" "}
          <CardTitle>DPIA Register</CardTitle>{" "}
          <CardDescription>All Data Protection Impact Assessments</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          {/* Search + Filter bar */}
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            {" "}
            <div className="relative flex-1">
              {" "}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
              <Input
                placeholder="Search DPIAs..."
                value={dpiaSearch}
                onChange={(e) => setDpiaSearch(e.target.value)}
                className="pl-9"
                data-testid="input-search-dpias"
              />{" "}
              {dpiaSearch && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  aria-label="Close"
                  onClick={() => setDpiaSearch("")}
                >
                  {" "}
                  <X className="h-3 w-3" />{" "}
                </Button>
              )}
            </div>{" "}
            <Select value={dpiaStatusFilter} onValueChange={setDpiaStatusFilter}>
              {" "}
              <SelectTrigger className="w-full sm:w-44" data-testid="select-dpia-status-filter">
                {" "}
                <Filter className="h-4 w-4 mr-2" /> <SelectValue placeholder="Status" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Status</SelectItem>{" "}
                <SelectItem value="draft">Draft</SelectItem>{" "}
                <SelectItem value="in_review">In Review</SelectItem>{" "}
                <SelectItem value="pending_dpo_approval">Pending DPO Approval</SelectItem>{" "}
                <SelectItem value="approved">Approved</SelectItem>{" "}
                <SelectItem value="approved_with_conditions">Approved with Conditions</SelectItem>{" "}
                <SelectItem value="requires_consultation">Requires Consultation</SelectItem>{" "}
                <SelectItem value="rejected">Rejected</SelectItem>{" "}
              </SelectContent>{" "}
            </Select>{" "}
          </div>{" "}
          {isLoading ? (
            <div className="space-y-3">
              {" "}
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  {" "}
                  <Skeleton className="h-12 w-12 rounded-md" />{" "}
                  <div className="space-y-2 flex-1">
                    {" "}
                    <Skeleton className="h-4 w-48" /> <Skeleton className="h-3 w-32" />{" "}
                  </div>{" "}
                </div>
              ))}
            </div>
          ) : dpias && dpias.length > 0 ? (
            filteredDpias.length === 0 ? (
              <div className="text-center py-8">
                {" "}
                <FileSearch className="h-10 w-10 mx-auto text-muted-foreground opacity-40 mb-2" />{" "}
                <p className="text-sm text-muted-foreground">No DPIAs match your filters</p>{" "}
              </div>
            ) : (
              <div className="space-y-3">
                {" "}
                {filteredDpias.map((dpia) => (
                  <div
                    key={dpia.id}
                    className="flex items-center justify-between gap-4 p-4 border rounded-md"
                    data-testid={`card-dpia-${dpia.id}`}
                  >
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <div className="h-12 w-12 rounded-md bg-primary/10 flex items-center justify-center">
                        {" "}
                        <FileSearch className="h-6 w-6 text-primary" />{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <p className="font-medium">{dpia.projectName}</p>{" "}
                        <p className="text-sm text-muted-foreground">{dpia.assessmentNumber}</p>{" "}
                        <p className="text-xs text-muted-foreground">
                          {" "}
                          Created {format(new Date(dpia.createdAt), "MMM d, yyyy")}
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {dpia.highRiskTriggers && (dpia.highRiskTriggers as string[]).length > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {" "}
                          {(dpia.highRiskTriggers as string[]).length} triggers
                        </Badge>
                      )}
                      {dpia.residualRiskScore && (
                        <Badge
                          variant={
                            dpia.residualRiskScore > 15
                              ? "destructive"
                              : dpia.residualRiskScore > 9
                                ? "default"
                                : "secondary"
                          }
                        >
                          {" "}
                          Risk: {dpia.residualRiskScore}/25
                        </Badge>
                      )}
                      <Badge className={statusColors[dpia.status || "draft"]}>
                        {" "}
                        {statusLabels[dpia.status || "draft"]}
                      </Badge>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          setSelectedDpia(dpia);
                          setIsViewOpen(true);
                        }}
                        data-testid={`button-view-dpia-${dpia.id}`}
                      >
                        {" "}
                        <Eye className="h-4 w-4" />{" "}
                      </Button>{" "}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleExport(dpia.id)}
                        data-testid={`button-export-dpia-${dpia.id}`}
                      >
                        {" "}
                        <Download className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="text-center py-12">
              {" "}
              <FileSearch className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />{" "}
              <p className="mt-3 text-muted-foreground">No DPIAs created yet</p>{" "}
              <p className="text-sm text-muted-foreground">
                Create a DPIA for high-risk processing activities
              </p>{" "}
            </div>
          )}
        </CardContent>{" "}
      </Card>{" "}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        {" "}
        <DialogContent className="max-w-4xl max-h-[90vh]">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>{selectedDpia?.projectName}</DialogTitle>{" "}
            <DialogDescription>
              {" "}
              {selectedDpia?.assessmentNumber} - GDPR Article 35 Assessment
            </DialogDescription>{" "}
          </DialogHeader>{" "}
          {selectedDpia && (
            <ScrollArea className="h-[70vh] pr-4">
              {" "}
              <div className="space-y-6">
                {" "}
                <div className="flex items-center gap-2">
                  {" "}
                  <Badge className={statusColors[selectedDpia.status || "draft"]}>
                    {" "}
                    {statusLabels[selectedDpia.status || "draft"]}
                  </Badge>{" "}
                  {selectedDpia.residualRiskScore && (
                    <Badge
                      variant={
                        selectedDpia.residualRiskScore > 15
                          ? "destructive"
                          : selectedDpia.residualRiskScore > 9
                            ? "default"
                            : "secondary"
                      }
                    >
                      {" "}
                      Residual Risk: {selectedDpia.residualRiskScore}/25
                    </Badge>
                  )}
                </div>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <FileCheck className="h-5 w-5" /> Processing Description
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-3">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Lawful Basis</Label>{" "}
                      <p>
                        {LAWFUL_BASES.find((b) => b.value === selectedDpia.lawfulBasis)?.label ||
                          "Not specified"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Processing Description</Label>{" "}
                      <p className="whitespace-pre-wrap">
                        {selectedDpia.processingDescription || "Not specified"}
                      </p>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Processing Purposes</Label>{" "}
                      <p className="whitespace-pre-wrap">
                        {selectedDpia.processingPurposes || "Not specified"}
                      </p>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <Users className="h-5 w-5" /> Data Subjects & Categories
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-3">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Data Subject Categories</Label>{" "}
                      <div className="flex flex-wrap gap-2 mt-1">
                        {" "}
                        {((selectedDpia.dataSubjectCategories as string[]) || []).map((cat, i) => (
                          <Badge key={i} variant="outline">
                            {cat}
                          </Badge>
                        ))}
                        {(!selectedDpia.dataSubjectCategories ||
                          (selectedDpia.dataSubjectCategories as string[]).length === 0) && (
                          <span className="text-muted-foreground">Not specified</span>
                        )}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Data Categories</Label>{" "}
                      <div className="flex flex-wrap gap-2 mt-1">
                        {" "}
                        {((selectedDpia.dataCategories as string[]) || []).map((cat, i) => (
                          <Badge key={i} variant="outline">
                            {cat}
                          </Badge>
                        ))}
                        {(!selectedDpia.dataCategories ||
                          (selectedDpia.dataCategories as string[]).length === 0) && (
                          <span className="text-muted-foreground">Not specified</span>
                        )}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Special Category Data</Label>{" "}
                      <p>{selectedDpia.specialCategoryData ? "Yes" : "No"}</p>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <AlertTriangle className="h-5 w-5" /> High-Risk Triggers
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="flex flex-wrap gap-2">
                      {" "}
                      {((selectedDpia.highRiskTriggers as string[]) || []).map((trigger, i) => (
                        <Badge key={i} variant="destructive">
                          {" "}
                          {HIGH_RISK_TRIGGERS.find((t) => t.id === trigger)?.label || trigger}
                        </Badge>
                      ))}
                      {(!selectedDpia.highRiskTriggers ||
                        (selectedDpia.highRiskTriggers as string[]).length === 0) && (
                        <span className="text-muted-foreground">
                          No high-risk triggers identified
                        </span>
                      )}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg flex items-center gap-2">
                      {" "}
                      <Shield className="h-5 w-5" /> Safeguards
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-3">
                    {" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Technical Measures</Label>{" "}
                      <div className="flex flex-wrap gap-2 mt-1">
                        {" "}
                        {((selectedDpia.technicalMeasures as string[]) || []).map((m, i) => (
                          <Badge key={i} variant="secondary">
                            {m}
                          </Badge>
                        ))}
                        {(!selectedDpia.technicalMeasures ||
                          (selectedDpia.technicalMeasures as string[]).length === 0) && (
                          <span className="text-muted-foreground">Not specified</span>
                        )}
                      </div>{" "}
                    </div>{" "}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">Organizational Measures</Label>{" "}
                      <div className="flex flex-wrap gap-2 mt-1">
                        {" "}
                        {((selectedDpia.organizationalMeasures as string[]) || []).map((m, i) => (
                          <Badge key={i} variant="secondary">
                            {m}
                          </Badge>
                        ))}
                        {(!selectedDpia.organizationalMeasures ||
                          (selectedDpia.organizationalMeasures as string[]).length === 0) && (
                          <span className="text-muted-foreground">Not specified</span>
                        )}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                {selectedDpia.crossBorderTransfer && (
                  <Card>
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle className="text-lg flex items-center gap-2">
                        {" "}
                        <Globe className="h-5 w-5" /> Cross-Border Transfers
                      </CardTitle>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-3">
                      {" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Destinations</Label>{" "}
                        <div className="flex flex-wrap gap-2 mt-1">
                          {" "}
                          {((selectedDpia.transferDestinations as string[]) || []).map(
                            (dest, i) => (
                              <Badge key={i} variant="outline">
                                {dest}
                              </Badge>
                            ),
                          )}
                        </div>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Safeguards</Label>{" "}
                        <p>{selectedDpia.transferSafeguards || "Not specified"}</p>{" "}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
                {selectedDpia.aiProcessing && (
                  <Card data-testid="card-ai-processing-view">
                    {" "}
                    <CardHeader>
                      {" "}
                      <CardTitle className="text-lg flex items-center gap-2">
                        {" "}
                        <Brain className="h-5 w-5" /> High-Risk AI Processing
                      </CardTitle>{" "}
                      <CardDescription>EU AI Act & GDPR Article 22 Compliance</CardDescription>{" "}
                    </CardHeader>{" "}
                    <CardContent className="space-y-3">
                      {" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">
                            AI Risk Classification (EU AI Act)
                          </Label>{" "}
                          <Badge
                            variant={
                              selectedDpia.aiRiskClassification === "unacceptable"
                                ? "destructive"
                                : selectedDpia.aiRiskClassification === "high"
                                  ? "default"
                                  : "secondary"
                            }
                            data-testid="badge-ai-risk-classification"
                          >
                            {" "}
                            {selectedDpia.aiRiskClassification
                              ? selectedDpia.aiRiskClassification.charAt(0).toUpperCase() +
                                selectedDpia.aiRiskClassification.slice(1) +
                                " Risk"
                              : "Not classified"}
                          </Badge>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">
                            GDPR Article 22 Applicable
                          </Label>{" "}
                          <p data-testid="text-article-22-applicable">
                            {selectedDpia.aiArticle22Applicable ? "Yes" : "No"}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">AI System Description</Label>{" "}
                        <p className="whitespace-pre-wrap" data-testid="text-ai-system-description">
                          {selectedDpia.aiSystemDescription || "Not specified"}
                        </p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">AI Lawful Basis</Label>{" "}
                        <p className="whitespace-pre-wrap" data-testid="text-ai-lawful-basis">
                          {selectedDpia.aiLawfulBasis || "Not specified"}
                        </p>{" "}
                      </div>{" "}
                      {selectedDpia.aiArticle22Applicable && (
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">
                            Article 22(3) Safeguards
                          </Label>{" "}
                          <p
                            className="whitespace-pre-wrap"
                            data-testid="text-article-22-safeguards"
                          >
                            {selectedDpia.aiArticle22Safeguards || "Not specified"}
                          </p>{" "}
                        </div>
                      )}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">
                          Human Oversight & Intervention
                        </Label>{" "}
                        <p className="whitespace-pre-wrap" data-testid="text-ai-human-review">
                          {selectedDpia.aiHumanReview || "Not specified"}
                        </p>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">
                            Transparency Measures
                          </Label>{" "}
                          <p className="whitespace-pre-wrap" data-testid="text-ai-transparency">
                            {selectedDpia.aiTransparencyMeasures || "Not specified"}
                          </p>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">Explainability</Label>{" "}
                          <p className="whitespace-pre-wrap" data-testid="text-ai-explainability">
                            {selectedDpia.aiExplainability || "Not specified"}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">Bias Assessment</Label>{" "}
                          <p className="whitespace-pre-wrap" data-testid="text-ai-bias">
                            {selectedDpia.aiBiasAssessment || "Not specified"}
                          </p>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">
                            Training Data Provenance
                          </Label>{" "}
                          <p className="whitespace-pre-wrap" data-testid="text-ai-training-data">
                            {selectedDpia.aiTrainingData || "Not specified"}
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Model Governance</Label>{" "}
                        <p className="whitespace-pre-wrap" data-testid="text-ai-model-governance">
                          {selectedDpia.aiModelGovernance || "Not specified"}
                        </p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Third-Party AI Vendors</Label>{" "}
                        <div className="flex flex-wrap gap-2 mt-1">
                          {" "}
                          {((selectedDpia.aiVendors as string[]) || []).map((vendor, i) => (
                            <Badge key={i} variant="outline" data-testid={`badge-ai-vendor-${i}`}>
                              {vendor}
                            </Badge>
                          ))}
                          {(!selectedDpia.aiVendors ||
                            (selectedDpia.aiVendors as string[]).length === 0) && (
                            <span className="text-muted-foreground">Not specified</span>
                          )}
                        </div>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Post-Market Monitoring</Label>{" "}
                        <p
                          className="whitespace-pre-wrap"
                          data-testid="text-ai-post-market-monitoring"
                        >
                          {selectedDpia.aiPostMarketMonitoring || "Not specified"}
                        </p>{" "}
                      </div>{" "}
                      <div className="grid grid-cols-2 gap-4">
                        {" "}
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">
                            EU AI Act Conformity Assessment
                          </Label>{" "}
                          <p data-testid="text-ai-conformity-assessment">
                            {selectedDpia.aiConformityAssessment ? "Yes" : "No"}
                          </p>{" "}
                        </div>{" "}
                        {selectedDpia.aiConformityAssessment && (
                          <div>
                            {" "}
                            <Label className="text-muted-foreground">Conformity Details</Label>{" "}
                            <p
                              className="whitespace-pre-wrap"
                              data-testid="text-ai-conformity-details"
                            >
                              {selectedDpia.aiConformityDetails || "Not specified"}
                            </p>{" "}
                          </div>
                        )}
                      </div>{" "}
                    </CardContent>{" "}
                  </Card>
                )}
                <Card>
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-lg">
                      Re-certification & Change Management
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent className="space-y-3">
                    {" "}
                    <div className="grid grid-cols-2 gap-4">
                      {" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Version</Label>{" "}
                        <p className="text-lg font-semibold">v{selectedDpia.version || 1}</p>{" "}
                      </div>{" "}
                      <div>
                        {" "}
                        <Label className="text-muted-foreground">Review Schedule</Label>{" "}
                        <p>{selectedDpia.reviewSchedule || "Not specified"}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    {selectedDpia.recertificationRequired && (
                      <div className="p-3 border border-orange-500/50 bg-orange-500/10 rounded-md">
                        {" "}
                        <div className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
                          {" "}
                          <AlertTriangle className="h-4 w-4" />{" "}
                          <span className="font-medium">Re-certification Required</span>{" "}
                        </div>{" "}
                        <p className="text-sm mt-1">
                          {selectedDpia.recertificationReason || "No reason provided"}
                        </p>{" "}
                      </div>
                    )}
                    <div>
                      {" "}
                      <Label className="text-muted-foreground">
                        Re-certification Triggers
                      </Label>{" "}
                      <div className="flex flex-wrap gap-2 mt-1">
                        {" "}
                        {((selectedDpia.recertificationTriggers as string[]) || []).map(
                          (trigger, i) => (
                            <Badge key={i} variant="outline">
                              {" "}
                              {RECERTIFICATION_TRIGGERS.find((t) => t.id === trigger)?.label ||
                                trigger}
                            </Badge>
                          ),
                        )}
                        {(!selectedDpia.recertificationTriggers ||
                          (selectedDpia.recertificationTriggers as string[]).length === 0) && (
                          <span className="text-muted-foreground">No triggers defined</span>
                        )}
                      </div>{" "}
                    </div>{" "}
                    {selectedDpia.changeLog &&
                      (selectedDpia.changeLog as ChangeLogEntry[]).length > 0 && (
                        <div>
                          {" "}
                          <Label className="text-muted-foreground">Change History</Label>{" "}
                          <div className="border rounded-md mt-1">
                            {" "}
                            <table className="w-full text-sm">
                              {" "}
                              <thead className="bg-muted">
                                {" "}
                                <tr>
                                  {" "}
                                  <th className="p-2 text-left">Date</th>{" "}
                                  <th className="p-2 text-left">Version</th>{" "}
                                  <th className="p-2 text-left">Changed By</th>{" "}
                                  <th className="p-2 text-left">Description</th>{" "}
                                </tr>{" "}
                              </thead>{" "}
                              <tbody>
                                {" "}
                                {(selectedDpia.changeLog as ChangeLogEntry[]).map((entry, i) => (
                                  <tr key={i} className="border-t">
                                    {" "}
                                    <td className="p-2">
                                      {format(new Date(entry.date), "MMM d, yyyy")}
                                    </td>{" "}
                                    <td className="p-2">v{entry.version}</td>{" "}
                                    <td className="p-2">{entry.changedBy}</td>{" "}
                                    <td className="p-2">{entry.description}</td>{" "}
                                  </tr>
                                ))}
                              </tbody>{" "}
                            </table>{" "}
                          </div>{" "}
                        </div>
                      )}
                  </CardContent>{" "}
                </Card>{" "}
                <div className="flex gap-2 justify-end pt-4">
                  {" "}
                  <Button
                    variant="outline"
                    onClick={() => handleExport(selectedDpia.id)}
                    data-testid="button-export-view"
                  >
                    {" "}
                    <Download className="h-4 w-4 mr-2" /> Export DOCX
                  </Button>{" "}
                  {selectedDpia.status === "draft" && (
                    <Button
                      onClick={() => {
                        updateMutation.mutate({
                          id: selectedDpia.id,
                          data: { status: "in_review" },
                        });
                        setIsViewOpen(false);
                      }}
                      data-testid="button-submit-review"
                    >
                      {" "}
                      Submit for Review
                    </Button>
                  )}
                  {selectedDpia.status === "in_review" && (
                    <Button
                      onClick={() => {
                        updateMutation.mutate({
                          id: selectedDpia.id,
                          data: { status: "pending_dpo_approval" },
                        });
                        setIsViewOpen(false);
                      }}
                    >
                      {" "}
                      Send to DPO
                    </Button>
                  )}
                  {selectedDpia.status === "pending_dpo_approval" && (
                    <>
                      {" "}
                      <Button
                        variant="outline"
                        onClick={() => {
                          updateMutation.mutate({
                            id: selectedDpia.id,
                            data: { status: "requires_consultation" },
                          });
                          setIsViewOpen(false);
                        }}
                      >
                        {" "}
                        Requires SA Consultation
                      </Button>{" "}
                      <Button
                        onClick={() => {
                          updateMutation.mutate({
                            id: selectedDpia.id,
                            data: { status: "approved" },
                          });
                          setIsViewOpen(false);
                        }}
                      >
                        {" "}
                        Approve
                      </Button>{" "}
                    </>
                  )}
                </div>{" "}
              </div>{" "}
            </ScrollArea>
          )}
        </DialogContent>{" "}
      </Dialog>{" "}
    </div>
  );
}
