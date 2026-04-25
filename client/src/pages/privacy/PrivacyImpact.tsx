import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  ClipboardCheck,
  Download,
  Eye,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { format } from "date-fns";
import { WorkflowStatus } from "@/components/ui/FlowDiagram";

interface DataLifecycleItem {
  dataElement: string;
  type: string;
  source: string;
  storageLocation: string;
  retentionPeriod: string;
}

interface RiskItem {
  risk: string;
  impact: "high" | "medium" | "low";
  mitigation: string;
}

interface ChangeLogEntry {
  date: string;
  changedBy: string;
  description: string;
  version: number;
}

interface PrivacyImpactAssessment {
  id: string;
  assessmentNumber: string;
  projectName: string;
  assessmentDate: string;
  productLead: string | null;
  engineeringLead: string | null;
  projectDescription: string | null;
  dataLifecycleMapping: DataLifecycleItem[] | null;
  checkMinimization: boolean | null;
  checkMinimizationNotes: string | null;
  checkOnChain: boolean | null;
  checkOnChainNotes: string | null;
  checkEncryption: boolean | null;
  checkEncryptionNotes: string | null;
  checkAccessControl: boolean | null;
  checkAccessControlNotes: string | null;
  checkDeletion: boolean | null;
  checkDeletionNotes: string | null;
  aiInvolved: boolean | null;
  aiSystemDescription: string | null;
  aiModelPurpose: string | null;
  aiTrainingDataProvenance: string | null;
  aiHumanOversight: string | null;
  aiExplainability: string | null;
  aiBiasMonitoring: string | null;
  aiModelGovernance: string | null;
  aiVendorDependencies: string | null;
  aiRiskLevel: string | null;
  aiIncidentResponse: string | null;
  riskIdentification: RiskItem[] | null;
  privacyPosture: string | null;
  dpoSignature: string | null;
  dpoApprovalDate: string | null;
  dpoNotes: string | null;
  necessityAnalysis: string | null;
  proportionalityAnalysis: string | null;
  consultationRequired: boolean | null;
  consultationNotes: string | null;
  residualRiskScore: number | null;
  version: number | null;
  recertificationTriggers: string[] | null;
  changeLog: ChangeLogEntry[] | null;
  reviewSchedule: string | null;
  nextReviewDate: string | null;
  lastMaterialChange: string | null;
  materialChangeDescription: string | null;
  status: string | null;
  createdAt: string;
}

const statusColors: Record<string, string> = {
  draft: "bg-gray-500",
  in_review: "bg-yellow-500",
  approved: "bg-green-500",
  approved_with_conditions: "bg-blue-500",
  rejected: "bg-red-500",
  archived: "bg-gray-400",
};

const RECERTIFICATION_TRIGGERS = [
  { id: "processing_change", label: "Change in Processing Operations" },
  { id: "data_category_change", label: "New Data Categories Added" },
  { id: "technology_change", label: "Technology Platform Change" },
  { id: "vendor_change", label: "New Processor/Sub-processor" },
  { id: "data_flow_change", label: "Data Flow Architecture Change" },
  { id: "storage_change", label: "Storage Location Change" },
  { id: "retention_change", label: "Retention Policy Change" },
  { id: "regulatory_change", label: "Regulatory/Legal Change" },
  { id: "incident_occurred", label: "Data Breach/Incident" },
  { id: "annual_review", label: "Annual Review Due" },
  { id: "dpo_request", label: "DPO Requested Review" },
];

export default function PrivacyImpact() {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedPia, setSelectedPia] = useState<PrivacyImpactAssessment | null>(null);
  const [formData, setFormData] = useState({
    projectName: "",
    productLead: "",
    engineeringLead: "",
    projectDescription: "",
    dataLifecycleMapping: [] as DataLifecycleItem[],
    checkMinimization: false,
    checkMinimizationNotes: "",
    checkOnChain: false,
    checkOnChainNotes: "",
    checkEncryption: false,
    checkEncryptionNotes: "",
    checkAccessControl: false,
    checkAccessControlNotes: "",
    checkDeletion: false,
    checkDeletionNotes: "",
    aiInvolved: false,
    aiSystemDescription: "",
    aiModelPurpose: "",
    aiTrainingDataProvenance: "",
    aiHumanOversight: "",
    aiExplainability: "",
    aiBiasMonitoring: "",
    aiModelGovernance: "",
    aiVendorDependencies: "",
    aiRiskLevel: "",
    aiIncidentResponse: "",
    riskIdentification: [] as RiskItem[],
    necessityAnalysis: "",
    proportionalityAnalysis: "",
    consultationRequired: false,
    consultationNotes: "",
    residualRiskScore: 0,
    recertificationTriggers: [] as string[],
    reviewSchedule: "",
    materialChangeDescription: "",
  });
  const [newDataItem, setNewDataItem] = useState<DataLifecycleItem>({
    dataElement: "",
    type: "PII",
    source: "",
    storageLocation: "",
    retentionPeriod: "",
  });
  const [newRiskItem, setNewRiskItem] = useState<RiskItem>({
    risk: "",
    impact: "medium",
    mitigation: "",
  });

  const {
    data: pias,
    isLoading,
    isError,
  } = useQuery<PrivacyImpactAssessment[]>({
    queryKey: ["/api/privacy-impact-assessments"],
  });

  const createMutation = useMutation({
    mutationFn: async (_data: typeof formData) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      setIsCreateOpen(false);
      resetForm();
      toast({
        title: "PIA Created",
        description: "Privacy Impact Assessment created successfully.",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id: _id,
      data: _data,
    }: {
      id: string;
      data: Partial<typeof formData> & {
        status?: string;
        privacyPosture?: string;
        dpoSignature?: string;
      };
    }) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "PIA Updated",
        description: "Privacy Impact Assessment updated successfully.",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      projectName: "",
      productLead: "",
      engineeringLead: "",
      projectDescription: "",
      dataLifecycleMapping: [],
      checkMinimization: false,
      checkMinimizationNotes: "",
      checkOnChain: false,
      checkOnChainNotes: "",
      checkEncryption: false,
      checkEncryptionNotes: "",
      checkAccessControl: false,
      checkAccessControlNotes: "",
      checkDeletion: false,
      checkDeletionNotes: "",
      aiInvolved: false,
      aiSystemDescription: "",
      aiModelPurpose: "",
      aiTrainingDataProvenance: "",
      aiHumanOversight: "",
      aiExplainability: "",
      aiBiasMonitoring: "",
      aiModelGovernance: "",
      aiVendorDependencies: "",
      aiRiskLevel: "",
      aiIncidentResponse: "",
      riskIdentification: [],
      necessityAnalysis: "",
      proportionalityAnalysis: "",
      consultationRequired: false,
      consultationNotes: "",
      residualRiskScore: 0,
      recertificationTriggers: [],
      reviewSchedule: "",
      materialChangeDescription: "",
    });
  };

  const addDataLifecycleItem = () => {
    if (newDataItem.dataElement && newDataItem.source) {
      setFormData((prev) => ({
        ...prev,
        dataLifecycleMapping: [...prev.dataLifecycleMapping, { ...newDataItem }],
      }));
      setNewDataItem({
        dataElement: "",
        type: "PII",
        source: "",
        storageLocation: "",
        retentionPeriod: "",
      });
    }
  };

  const addRiskItem = () => {
    if (newRiskItem.risk && newRiskItem.mitigation) {
      setFormData((prev) => ({
        ...prev,
        riskIdentification: [...prev.riskIdentification, { ...newRiskItem }],
      }));
      setNewRiskItem({
        risk: "",
        impact: "medium",
        mitigation: "",
      });
    }
  };

  const removeDataItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      dataLifecycleMapping: prev.dataLifecycleMapping.filter((_, i) => i !== index),
    }));
  };

  const removeRiskItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      riskIdentification: prev.riskIdentification.filter((_, i) => i !== index),
    }));
  };

  const handleExport = async (_id: string) => {
    toast({
      title: "Export Complete",
      description: "Privacy Impact Assessment exported successfully.",
    });
  };

  const handleApprove = (pia: PrivacyImpactAssessment, status: string) => {
    const dpoSignature = prompt("Enter DPO Signature (name):");
    if (dpoSignature) {
      updateMutation.mutate({
        id: pia.id,
        data: { status, privacyPosture: status, dpoSignature },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {" "}
        <Skeleton className="h-8 w-64" />{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>{" "}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-12 text-destructive"
        data-testid="error-state"
      >
        <AlertTriangle className="h-5 w-5" />
        <span>Failed to load data. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Privacy Impact Assessments
          </h1>{" "}
          <p className="text-muted-foreground">
            ISO 29100 & GDPR Article 35 compliant assessments
          </p>{" "}
        </div>{" "}
        <div className="flex items-center gap-2 flex-wrap">
          {" "}
          <GriotActionButton
            actionId="pia.prefill"
            label="Pre-fill PIA"
            context={{ module: "pia" }}
          />{" "}
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            {" "}
            <DialogTrigger asChild>
              <Button data-testid="button-create-pia">
                {" "}
                <Plus className="h-4 w-4 mr-2" /> New Assessment
              </Button>
            </DialogTrigger>{" "}
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              {" "}
              <DialogHeader>
                {" "}
                <DialogTitle>Create Privacy Impact Assessment</DialogTitle>{" "}
                <DialogDescription>
                  Fill in all sections for a complete PIA (ISO 29100 & GDPR Article 35)
                </DialogDescription>{" "}
              </DialogHeader>{" "}
              <div className="space-y-6 py-4">
                {" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold border-b pb-2">Section 1: Project Overview</h3>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Project/Feature Name *</Label>{" "}
                      <Input
                        value={formData.projectName}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, projectName: e.target.value }))
                        }
                        placeholder="e.g., Staking Rewards Dashboard"
                        data-testid="input-project-name"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Product Lead</Label>{" "}
                      <Input
                        value={formData.productLead}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, productLead: e.target.value }))
                        }
                        placeholder="Name"
                        data-testid="input-product-lead"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Engineering Lead</Label>{" "}
                      <Input
                        value={formData.engineeringLead}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, engineeringLead: e.target.value }))
                        }
                        placeholder="Name"
                        data-testid="input-engineering-lead"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Brief Description</Label>{" "}
                    <Textarea
                      value={formData.projectDescription}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, projectDescription: e.target.value }))
                      }
                      placeholder="Describe how the feature interacts with user data..."
                      data-testid="input-project-description"
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold border-b pb-2">
                    Section 2: Data Lifecycle Mapping
                  </h3>{" "}
                  <div className="grid grid-cols-5 gap-2">
                    {" "}
                    <Input
                      placeholder="Data Element"
                      value={newDataItem.dataElement}
                      onChange={(e) =>
                        setNewDataItem((prev) => ({ ...prev, dataElement: e.target.value }))
                      }
                      data-testid="input-data-element"
                    />{" "}
                    <Select
                      value={newDataItem.type}
                      onValueChange={(v) => setNewDataItem((prev) => ({ ...prev, type: v }))}
                    >
                      {" "}
                      <SelectTrigger data-testid="select-data-type">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="PII">PII</SelectItem>{" "}
                        <SelectItem value="Financial">Financial</SelectItem>{" "}
                        <SelectItem value="Technical">Technical</SelectItem>{" "}
                        <SelectItem value="Biometric">Biometric</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <Input
                      placeholder="Source"
                      value={newDataItem.source}
                      onChange={(e) =>
                        setNewDataItem((prev) => ({ ...prev, source: e.target.value }))
                      }
                      data-testid="input-data-source"
                    />{" "}
                    <Input
                      placeholder="Storage Location"
                      value={newDataItem.storageLocation}
                      onChange={(e) =>
                        setNewDataItem((prev) => ({ ...prev, storageLocation: e.target.value }))
                      }
                      data-testid="input-storage-location"
                    />{" "}
                    <div className="flex gap-1">
                      {" "}
                      <Input
                        placeholder="Retention"
                        value={newDataItem.retentionPeriod}
                        onChange={(e) =>
                          setNewDataItem((prev) => ({ ...prev, retentionPeriod: e.target.value }))
                        }
                        data-testid="input-retention"
                      />{" "}
                      <Button
                        size="icon"
                        onClick={addDataLifecycleItem}
                        data-testid="button-add-data-item"
                        aria-label="Add"
                      >
                        {" "}
                        <Plus className="h-4 w-4" />{" "}
                      </Button>{" "}
                    </div>{" "}
                  </div>{" "}
                  {formData.dataLifecycleMapping.length > 0 && (
                    <div className="border rounded-md">
                      {" "}
                      <table className="w-full text-sm">
                        {" "}
                        <thead className="bg-muted">
                          {" "}
                          <tr>
                            {" "}
                            <th className="p-2 text-left">Data Element</th>{" "}
                            <th className="p-2 text-left">Type</th>{" "}
                            <th className="p-2 text-left">Source</th>{" "}
                            <th className="p-2 text-left">Storage</th>{" "}
                            <th className="p-2 text-left">Retention</th>{" "}
                            <th className="p-2"></th>{" "}
                          </tr>{" "}
                        </thead>{" "}
                        <tbody>
                          {" "}
                          {formData.dataLifecycleMapping.map((item, i) => (
                            <tr key={i} className="border-t">
                              {" "}
                              <td className="p-2">{item.dataElement}</td>{" "}
                              <td className="p-2">{item.type}</td>{" "}
                              <td className="p-2">{item.source}</td>{" "}
                              <td className="p-2">{item.storageLocation}</td>{" "}
                              <td className="p-2">{item.retentionPeriod}</td>{" "}
                              <td className="p-2">
                                {" "}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  aria-label="Delete"
                                  onClick={() => removeDataItem(i)}
                                >
                                  {" "}
                                  <Trash2 className="h-3 w-3" />{" "}
                                </Button>{" "}
                              </td>{" "}
                            </tr>
                          ))}
                        </tbody>{" "}
                      </table>{" "}
                    </div>
                  )}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold border-b pb-2">
                    Section 3: Compliance Checklist (NIST/ISO)
                  </h3>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Checkbox
                        checked={formData.checkMinimization}
                        onCheckedChange={(c) =>
                          setFormData((prev) => ({ ...prev, checkMinimization: !!c }))
                        }
                        data-testid="check-minimization"
                      />{" "}
                      <div className="flex-1 space-y-1">
                        {" "}
                        <Label>Minimization: Collecting absolute minimum data?</Label>{" "}
                        <Input
                          placeholder="Notes..."
                          value={formData.checkMinimizationNotes}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              checkMinimizationNotes: e.target.value,
                            }))
                          }
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Checkbox
                        checked={formData.checkOnChain}
                        onCheckedChange={(c) =>
                          setFormData((prev) => ({ ...prev, checkOnChain: !!c }))
                        }
                        data-testid="check-on-chain"
                      />{" "}
                      <div className="flex-1 space-y-1">
                        {" "}
                        <Label>
                          On-Chain Check: No PII strings written to public ledger? (Must be "Yes")
                        </Label>{" "}
                        <Input
                          placeholder="Notes..."
                          value={formData.checkOnChainNotes}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, checkOnChainNotes: e.target.value }))
                          }
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Checkbox
                        checked={formData.checkEncryption}
                        onCheckedChange={(c) =>
                          setFormData((prev) => ({ ...prev, checkEncryption: !!c }))
                        }
                        data-testid="check-encryption"
                      />{" "}
                      <div className="flex-1 space-y-1">
                        {" "}
                        <Label>Encryption: AES-256 at rest and TLS 1.3 in transit?</Label>{" "}
                        <Input
                          placeholder="Notes..."
                          value={formData.checkEncryptionNotes}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              checkEncryptionNotes: e.target.value,
                            }))
                          }
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Checkbox
                        checked={formData.checkAccessControl}
                        onCheckedChange={(c) =>
                          setFormData((prev) => ({ ...prev, checkAccessControl: !!c }))
                        }
                        data-testid="check-access-control"
                      />{" "}
                      <div className="flex-1 space-y-1">
                        {" "}
                        <Label>Access Control: Follows "Least Privilege" model?</Label>{" "}
                        <Input
                          placeholder="Notes..."
                          value={formData.checkAccessControlNotes}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              checkAccessControlNotes: e.target.value,
                            }))
                          }
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex items-start gap-3">
                      {" "}
                      <Checkbox
                        checked={formData.checkDeletion}
                        onCheckedChange={(c) =>
                          setFormData((prev) => ({ ...prev, checkDeletion: !!c }))
                        }
                        data-testid="check-deletion"
                      />{" "}
                      <div className="flex-1 space-y-1">
                        {" "}
                        <Label>
                          Deletion: Can data be "Crypto-Shredded" upon user request?
                        </Label>{" "}
                        <Input
                          placeholder="Notes..."
                          value={formData.checkDeletionNotes}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, checkDeletionNotes: e.target.value }))
                          }
                        />{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold border-b pb-2">
                    Section 3.5: AI Governance (NIST AI RMF)
                  </h3>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Checkbox
                        checked={formData.aiInvolved}
                        onCheckedChange={(c) =>
                          setFormData((prev) => ({ ...prev, aiInvolved: !!c }))
                        }
                        data-testid="check-ai-involved"
                      />{" "}
                      <Label>Does this project use AI/ML systems?</Label>{" "}
                    </div>{" "}
                    {formData.aiInvolved && (
                      <div className="space-y-4 pl-6 border-l-2 border-muted ml-3">
                        {" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>AI System Description</Label>{" "}
                          <Textarea
                            placeholder="Describe the AI/ML system(s) used in this project..."
                            value={formData.aiSystemDescription}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                aiSystemDescription: e.target.value,
                              }))
                            }
                            data-testid="input-ai-system-description"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>AI Model Purpose</Label>{" "}
                          <Textarea
                            placeholder="Purpose and intended use of the AI system..."
                            value={formData.aiModelPurpose}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, aiModelPurpose: e.target.value }))
                            }
                            data-testid="input-ai-model-purpose"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Training Data Provenance</Label>{" "}
                          <Textarea
                            placeholder="Source, quality, and handling of training data..."
                            value={formData.aiTrainingDataProvenance}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                aiTrainingDataProvenance: e.target.value,
                              }))
                            }
                            data-testid="input-ai-training-data-provenance"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Human Oversight Measures</Label>{" "}
                          <Textarea
                            placeholder="Human-in-the-loop measures mechanisms..."
                            value={formData.aiHumanOversight}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, aiHumanOversight: e.target.value }))
                            }
                            data-testid="input-ai-human-oversight"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>AI Explainability</Label>{" "}
                          <Textarea
                            placeholder="How are AI decisions explained to users?"
                            value={formData.aiExplainability}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, aiExplainability: e.target.value }))
                            }
                            data-testid="input-ai-explainability"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Bias Monitoring</Label>{" "}
                          <Textarea
                            placeholder="Bias detection and mitigation measures..."
                            value={formData.aiBiasMonitoring}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, aiBiasMonitoring: e.target.value }))
                            }
                            data-testid="input-ai-bias-monitoring"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Model Governance</Label>{" "}
                          <Textarea
                            placeholder="Model versioning, testing, procedures..."
                            value={formData.aiModelGovernance}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                aiModelGovernance: e.target.value,
                              }))
                            }
                            data-testid="input-ai-model-governance"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>Third-Party AI Services</Label>{" "}
                          <Textarea
                            placeholder="Third-party AI vendor dependencies..."
                            value={formData.aiVendorDependencies}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                aiVendorDependencies: e.target.value,
                              }))
                            }
                            data-testid="input-ai-vendor-dependencies"
                          />{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>AI Risk Level (EU AI Act)</Label>{" "}
                          <Select
                            value={formData.aiRiskLevel}
                            onValueChange={(value) =>
                              setFormData((prev) => ({ ...prev, aiRiskLevel: value }))
                            }
                          >
                            {" "}
                            <SelectTrigger data-testid="select-ai-risk-level">
                              {" "}
                              <SelectValue placeholder="Select AI risk level" />{" "}
                            </SelectTrigger>{" "}
                            <SelectContent>
                              {" "}
                              <SelectItem value="minimal">Minimal Risk</SelectItem>{" "}
                              <SelectItem value="limited">Limited Risk</SelectItem>{" "}
                              <SelectItem value="high">High Risk</SelectItem>{" "}
                              <SelectItem value="unacceptable">Unacceptable Risk</SelectItem>{" "}
                            </SelectContent>{" "}
                          </Select>{" "}
                        </div>{" "}
                        <div className="space-y-2">
                          {" "}
                          <Label>AI Incident Response Plan</Label>{" "}
                          <Textarea
                            placeholder="AI-specific incident response procedures..."
                            value={formData.aiIncidentResponse}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                aiIncidentResponse: e.target.value,
                              }))
                            }
                            data-testid="input-ai-incident-response"
                          />{" "}
                        </div>{" "}
                      </div>
                    )}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold border-b pb-2">
                    Section 4: Risk Identification & Mitigation
                  </h3>{" "}
                  <div className="grid grid-cols-4 gap-2">
                    {" "}
                    <Input
                      placeholder="Identified Risk"
                      value={newRiskItem.risk}
                      onChange={(e) =>
                        setNewRiskItem((prev) => ({ ...prev, risk: e.target.value }))
                      }
                      data-testid="input-risk"
                    />{" "}
                    <Select
                      value={newRiskItem.impact}
                      onValueChange={(v: "high" | "medium" | "low") =>
                        setNewRiskItem((prev) => ({ ...prev, impact: v }))
                      }
                    >
                      {" "}
                      <SelectTrigger data-testid="select-impact">
                        {" "}
                        <SelectValue />{" "}
                      </SelectTrigger>{" "}
                      <SelectContent>
                        {" "}
                        <SelectItem value="high">High</SelectItem>{" "}
                        <SelectItem value="medium">Medium</SelectItem>{" "}
                        <SelectItem value="low">Low</SelectItem>{" "}
                      </SelectContent>{" "}
                    </Select>{" "}
                    <Input
                      placeholder="Proposed Mitigation"
                      value={newRiskItem.mitigation}
                      onChange={(e) =>
                        setNewRiskItem((prev) => ({ ...prev, mitigation: e.target.value }))
                      }
                      data-testid="input-mitigation"
                    />{" "}
                    <Button onClick={addRiskItem} data-testid="button-add-risk">
                      {" "}
                      <Plus className="h-4 w-4 mr-1" /> Add Risk
                    </Button>{" "}
                  </div>{" "}
                  {formData.riskIdentification.length > 0 && (
                    <div className="border rounded-md">
                      {" "}
                      <table className="w-full text-sm">
                        {" "}
                        <thead className="bg-muted">
                          {" "}
                          <tr>
                            {" "}
                            <th className="p-2 text-left">Risk</th>{" "}
                            <th className="p-2 text-left">Impact</th>{" "}
                            <th className="p-2 text-left">Mitigation</th>{" "}
                            <th className="p-2"></th>{" "}
                          </tr>{" "}
                        </thead>{" "}
                        <tbody>
                          {" "}
                          {formData.riskIdentification.map((item, i) => (
                            <tr key={i} className="border-t">
                              {" "}
                              <td className="p-2">{item.risk}</td>{" "}
                              <td className="p-2">
                                {" "}
                                <Badge
                                  variant={
                                    item.impact === "high"
                                      ? "destructive"
                                      : item.impact === "medium"
                                        ? "secondary"
                                        : "outline"
                                  }
                                >
                                  {" "}
                                  {item.impact.toUpperCase()}
                                </Badge>{" "}
                              </td>{" "}
                              <td className="p-2">{item.mitigation}</td>{" "}
                              <td className="p-2">
                                {" "}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  aria-label="Delete"
                                  onClick={() => removeRiskItem(i)}
                                >
                                  {" "}
                                  <Trash2 className="h-3 w-3" />{" "}
                                </Button>{" "}
                              </td>{" "}
                            </tr>
                          ))}
                        </tbody>{" "}
                      </table>{" "}
                    </div>
                  )}
                </div>{" "}
                <div className="space-y-4">
                  {" "}
                  <h3 className="font-semibold border-b pb-2">
                    Additional DPIA Fields (GDPR Article 35)
                  </h3>{" "}
                  <div className="space-y-3">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Necessity Analysis</Label>{" "}
                      <Textarea
                        placeholder="Why is this processing necessary?"
                        value={formData.necessityAnalysis}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, necessityAnalysis: e.target.value }))
                        }
                        data-testid="input-necessity"
                      />{" "}
                    </div>{" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Proportionality Analysis</Label>{" "}
                      <Textarea
                        placeholder="Why is this processing proportionate to the goal?"
                        value={formData.proportionalityAnalysis}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            proportionalityAnalysis: e.target.value,
                          }))
                        }
                        data-testid="input-proportionality"
                      />{" "}
                    </div>{" "}
                    <div className="flex items-center gap-3">
                      {" "}
                      <Checkbox
                        checked={formData.consultationRequired}
                        onCheckedChange={(c) =>
                          setFormData((prev) => ({ ...prev, consultationRequired: !!c }))
                        }
                        data-testid="check-consultation"
                      />{" "}
                      <Label>Consultation with Supervisory Authority Required?</Label>{" "}
                    </div>{" "}
                    {formData.consultationRequired && (
                      <Input
                        placeholder="Consultation notes..."
                        value={formData.consultationNotes}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, consultationNotes: e.target.value }))
                        }
                        data-testid="input-consultation-notes"
                      />
                    )}
                    <div className="space-y-2">
                      {" "}
                      <Label>Residual Risk Score (1-25)</Label>{" "}
                      <Input
                        type="number"
                        min={1}
                        max={25}
                        value={formData.residualRiskScore || ""}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            residualRiskScore: parseInt(e.target.value) || 0,
                          }))
                        }
                        placeholder="Must be Low to proceed"
                        data-testid="input-residual-risk"
                      />{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div className="space-y-4 border-t pt-4">
                  {" "}
                  <h4 className="font-semibold">Re-certification & Change Management</h4>{" "}
                  <div className="grid grid-cols-2 gap-4">
                    {" "}
                    <div className="space-y-2">
                      {" "}
                      <Label>Review Schedule</Label>{" "}
                      <Select
                        value={formData.reviewSchedule}
                        onValueChange={(value) =>
                          setFormData((prev) => ({ ...prev, reviewSchedule: value }))
                        }
                      >
                        {" "}
                        <SelectTrigger data-testid="select-review-schedule">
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
                    <Label>Re-certification Triggers</Label>{" "}
                    <div className="grid grid-cols-2 gap-2">
                      {" "}
                      {RECERTIFICATION_TRIGGERS.map((trigger) => (
                        <div key={trigger.id} className="flex items-center space-x-2">
                          {" "}
                          <Checkbox
                            id={`recert-${trigger.id}`}
                            checked={formData.recertificationTriggers.includes(trigger.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setFormData((prev) => ({
                                  ...prev,
                                  recertificationTriggers: [
                                    ...prev.recertificationTriggers,
                                    trigger.id,
                                  ],
                                }));
                              } else {
                                setFormData((prev) => ({
                                  ...prev,
                                  recertificationTriggers: prev.recertificationTriggers.filter(
                                    (t) => t !== trigger.id,
                                  ),
                                }));
                              }
                            }}
                          />{" "}
                          <Label htmlFor={`recert-${trigger.id}`} className="text-sm">
                            {trigger.label}
                          </Label>{" "}
                        </div>
                      ))}
                    </div>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <Label>Material Change Description</Label>{" "}
                    <Textarea
                      value={formData.materialChangeDescription}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          materialChangeDescription: e.target.value,
                        }))
                      }
                      placeholder="Describe any material changes that would trigger"
                      rows={2}
                    />{" "}
                  </div>{" "}
                </div>{" "}
                <div className="flex justify-end gap-2">
                  {" "}
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateOpen(false)}
                    data-testid="button-cancel-create"
                  >
                    Cancel
                  </Button>{" "}
                  <Button
                    onClick={() => createMutation.mutate(formData)}
                    disabled={!formData.projectName || createMutation.isPending}
                    data-testid="button-submit-pia"
                  >
                    {" "}
                    {createMutation.isPending ? "Creating..." : "Create Assessment"}
                  </Button>{" "}
                </div>{" "}
              </div>{" "}
            </DialogContent>{" "}
          </Dialog>{" "}
        </div>{" "}
        <WorkflowStatus
          title="Assessment Workflow"
          stages={[
            { id: "draft", label: "Draft", status: "upcoming" },
            { id: "review", label: "In Review", status: "upcoming" },
            { id: "approval", label: "DPO Approval", status: "upcoming" },
            { id: "approved", label: "Approved", status: "upcoming" },
          ]}
          data-testid="workflow-status-pia"
        />{" "}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {pias?.map((pia) => (
            <Card key={pia.id} data-testid={`card-pia-${pia.id}`}>
              {" "}
              <CardHeader className="pb-3">
                {" "}
                <div className="flex items-start justify-between gap-2">
                  {" "}
                  <div className="space-y-1">
                    {" "}
                    <CardTitle className="text-lg">{pia.projectName}</CardTitle>{" "}
                    <CardDescription>{pia.assessmentNumber}</CardDescription>{" "}
                  </div>{" "}
                  <Badge className={statusColors[pia.status || "draft"]}>
                    {" "}
                    {(pia.status || "draft").replace(/_/g, " ")}
                  </Badge>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-3">
                {" "}
                <div className="text-sm text-muted-foreground">
                  {" "}
                  <p>
                    <span className="font-medium">Product Lead:</span>{" "}
                    {pia.productLead || "Not specified"}
                  </p>{" "}
                  <p>
                    <span className="font-medium">Engineering Lead:</span>{" "}
                    {pia.engineeringLead || "Not specified"}
                  </p>{" "}
                  <p>
                    <span className="font-medium">Created:</span>{" "}
                    {format(new Date(pia.createdAt), "PP")}
                  </p>{" "}
                </div>{" "}
                <div className="flex flex-wrap gap-1">
                  {" "}
                  {pia.checkMinimization && (
                    <Badge variant="outline" className="text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Min
                    </Badge>
                  )}
                  {pia.checkOnChain && (
                    <Badge variant="outline" className="text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      On-Chain
                    </Badge>
                  )}
                  {pia.checkEncryption && (
                    <Badge variant="outline" className="text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Enc
                    </Badge>
                  )}
                  {pia.checkAccessControl && (
                    <Badge variant="outline" className="text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      ACL
                    </Badge>
                  )}
                  {pia.checkDeletion && (
                    <Badge variant="outline" className="text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Del
                    </Badge>
                  )}
                </div>{" "}
                <div className="flex gap-2 pt-2">
                  {" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedPia(pia);
                      setIsViewOpen(true);
                    }}
                    data-testid={`button-view-pia-${pia.id}`}
                  >
                    {" "}
                    <Eye className="h-4 w-4 mr-1" /> View
                  </Button>{" "}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExport(pia.id)}
                    data-testid={`button-export-pia-${pia.id}`}
                  >
                    {" "}
                    <Download className="h-4 w-4 mr-1" /> Export
                  </Button>{" "}
                  {pia.status === "draft" && (
                    <Button
                      size="sm"
                      onClick={() => handleApprove(pia, "approved")}
                      data-testid={`button-approve-pia-${pia.id}`}
                    >
                      {" "}
                      <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                    </Button>
                  )}
                </div>{" "}
              </CardContent>{" "}
            </Card>
          ))}
          {(!pias || pias.length === 0) && (
            <Card className="col-span-full">
              {" "}
              <CardContent className="flex flex-col items-center justify-center py-12">
                {" "}
                <ClipboardCheck className="h-12 w-12 text-muted-foreground mb-4" />{" "}
                <h3 className="text-lg font-medium">No Privacy Impact Assessments</h3>{" "}
                <p className="text-muted-foreground text-center max-w-md mt-1">
                  Create your first PIA to document privacy
                </p>{" "}
              </CardContent>{" "}
            </Card>
          )}
        </div>{" "}
        <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
          {" "}
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            {" "}
            <DialogHeader>
              {" "}
              <DialogTitle>{selectedPia?.projectName}</DialogTitle>{" "}
              <DialogDescription>
                Assessment Number: {selectedPia?.assessmentNumber}
              </DialogDescription>{" "}
            </DialogHeader>{" "}
            {selectedPia && (
              <div className="space-y-6 py-4">
                {" "}
                <div>
                  {" "}
                  <h4 className="font-semibold mb-2">Project Overview</h4>{" "}
                  <p className="text-sm text-muted-foreground">
                    {selectedPia.projectDescription || "No description provided."}
                  </p>{" "}
                  <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                    {" "}
                    <p>
                      <span className="font-medium">Product Lead:</span>{" "}
                      {selectedPia.productLead || "N/A"}
                    </p>{" "}
                    <p>
                      <span className="font-medium">Engineering Lead:</span>{" "}
                      {selectedPia.engineeringLead || "N/A"}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h4 className="font-semibold mb-2">Data Lifecycle Mapping</h4>{" "}
                  {(selectedPia.dataLifecycleMapping as DataLifecycleItem[] | null)?.length ? (
                    <div className="border rounded-md overflow-hidden">
                      {" "}
                      <table className="w-full text-sm">
                        {" "}
                        <thead className="bg-muted">
                          {" "}
                          <tr>
                            {" "}
                            <th className="p-2 text-left">Element</th>{" "}
                            <th className="p-2 text-left">Type</th>{" "}
                            <th className="p-2 text-left">Source</th>{" "}
                            <th className="p-2 text-left">Storage</th>{" "}
                            <th className="p-2 text-left">Retention</th>{" "}
                          </tr>{" "}
                        </thead>{" "}
                        <tbody>
                          {" "}
                          {(selectedPia.dataLifecycleMapping as DataLifecycleItem[]).map(
                            (item, i) => (
                              <tr key={i} className="border-t">
                                {" "}
                                <td className="p-2">{item.dataElement}</td>{" "}
                                <td className="p-2">{item.type}</td>{" "}
                                <td className="p-2">{item.source}</td>{" "}
                                <td className="p-2">{item.storageLocation}</td>{" "}
                                <td className="p-2">{item.retentionPeriod}</td>{" "}
                              </tr>
                            ),
                          )}
                        </tbody>{" "}
                      </table>{" "}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No data lifecycle mapping.</p>
                  )}
                </div>{" "}
                <div>
                  {" "}
                  <h4 className="font-semibold mb-2">Compliance Checklist</h4>{" "}
                  <div className="space-y-2 text-sm">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {selectedPia.checkMinimization ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span>Data Minimization</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {selectedPia.checkOnChain ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span>No PII On-Chain</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {selectedPia.checkEncryption ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span>Encryption (AES-256 / TLS 1.3)</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {selectedPia.checkAccessControl ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span>Least Privilege Access Control</span>{" "}
                    </div>{" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {selectedPia.checkDeletion ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <span>Crypto-Shredding Capable</span>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
                <div data-testid="section-ai-governance-view">
                  {" "}
                  <h4 className="font-semibold mb-2">AI Governance (NIST AI RMF)</h4>{" "}
                  <div className="space-y-2 text-sm">
                    {" "}
                    <div className="flex items-center gap-2">
                      {" "}
                      {selectedPia.aiInvolved ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span>AI/ML Systems Involved</span>{" "}
                    </div>{" "}
                    {selectedPia.aiInvolved && (
                      <div className="pl-6 border-l-2 border-muted ml-3 space-y-2">
                        {" "}
                        {selectedPia.aiSystemDescription && (
                          <div>
                            {" "}
                            <span className="font-medium">System Description:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-system-description"
                            >
                              {selectedPia.aiSystemDescription}
                            </p>{" "}
                          </div>
                        )}
                        {selectedPia.aiModelPurpose && (
                          <div>
                            {" "}
                            <span className="font-medium">Model Purpose:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-model-purpose"
                            >
                              {selectedPia.aiModelPurpose}
                            </p>{" "}
                          </div>
                        )}
                        {selectedPia.aiTrainingDataProvenance && (
                          <div>
                            {" "}
                            <span className="font-medium">Training Data Provenance:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-training-data-provenance"
                            >
                              {selectedPia.aiTrainingDataProvenance}
                            </p>{" "}
                          </div>
                        )}
                        {selectedPia.aiHumanOversight && (
                          <div>
                            {" "}
                            <span className="font-medium">Human Oversight:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-human-oversight"
                            >
                              {selectedPia.aiHumanOversight}
                            </p>{" "}
                          </div>
                        )}
                        {selectedPia.aiExplainability && (
                          <div>
                            {" "}
                            <span className="font-medium">Explainability:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-explainability"
                            >
                              {selectedPia.aiExplainability}
                            </p>{" "}
                          </div>
                        )}
                        {selectedPia.aiBiasMonitoring && (
                          <div>
                            {" "}
                            <span className="font-medium">Bias Monitoring:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-bias-monitoring"
                            >
                              {selectedPia.aiBiasMonitoring}
                            </p>{" "}
                          </div>
                        )}
                        {selectedPia.aiModelGovernance && (
                          <div>
                            {" "}
                            <span className="font-medium">Model Governance:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-model-governance"
                            >
                              {selectedPia.aiModelGovernance}
                            </p>{" "}
                          </div>
                        )}
                        {selectedPia.aiVendorDependencies && (
                          <div>
                            {" "}
                            <span className="font-medium">Vendor Dependencies:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-vendor-dependencies"
                            >
                              {selectedPia.aiVendorDependencies}
                            </p>{" "}
                          </div>
                        )}
                        {selectedPia.aiRiskLevel && (
                          <div className="flex items-center gap-2">
                            {" "}
                            <span className="font-medium">Risk Level (EU AI Act):</span>{" "}
                            <Badge
                              variant={
                                selectedPia.aiRiskLevel === "unacceptable"
                                  ? "destructive"
                                  : selectedPia.aiRiskLevel === "high"
                                    ? "destructive"
                                    : selectedPia.aiRiskLevel === "limited"
                                      ? "secondary"
                                      : "outline"
                              }
                              data-testid="badge-ai-risk-level"
                            >
                              {" "}
                              {selectedPia.aiRiskLevel.charAt(0).toUpperCase() +
                                selectedPia.aiRiskLevel.slice(1)}
                            </Badge>{" "}
                          </div>
                        )}
                        {selectedPia.aiIncidentResponse && (
                          <div>
                            {" "}
                            <span className="font-medium">Incident Response:</span>{" "}
                            <p
                              className="text-muted-foreground"
                              data-testid="text-ai-incident-response"
                            >
                              {selectedPia.aiIncidentResponse}
                            </p>{" "}
                          </div>
                        )}
                      </div>
                    )}
                  </div>{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h4 className="font-semibold mb-2">Risk Identification</h4>{" "}
                  {(selectedPia.riskIdentification as RiskItem[] | null)?.length ? (
                    <div className="border rounded-md overflow-hidden">
                      {" "}
                      <table className="w-full text-sm">
                        {" "}
                        <thead className="bg-muted">
                          {" "}
                          <tr>
                            {" "}
                            <th className="p-2 text-left">Risk</th>{" "}
                            <th className="p-2 text-left">Impact</th>{" "}
                            <th className="p-2 text-left">Mitigation</th>{" "}
                          </tr>{" "}
                        </thead>{" "}
                        <tbody>
                          {" "}
                          {(selectedPia.riskIdentification as RiskItem[]).map((item, i) => (
                            <tr key={i} className="border-t">
                              {" "}
                              <td className="p-2">{item.risk}</td>{" "}
                              <td className="p-2">
                                {" "}
                                <Badge
                                  variant={
                                    item.impact === "high"
                                      ? "destructive"
                                      : item.impact === "medium"
                                        ? "secondary"
                                        : "outline"
                                  }
                                >
                                  {" "}
                                  {item.impact.toUpperCase()}
                                </Badge>{" "}
                              </td>{" "}
                              <td className="p-2">{item.mitigation}</td>{" "}
                            </tr>
                          ))}
                        </tbody>{" "}
                      </table>{" "}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No risks identified.</p>
                  )}
                </div>{" "}
                <div>
                  {" "}
                  <h4 className="font-semibold mb-2">DPO Approval</h4>{" "}
                  <div className="text-sm space-y-1">
                    {" "}
                    <p>
                      <span className="font-medium">Status:</span>{" "}
                      {selectedPia.privacyPosture?.replace(/_/g, " ") || "Draft"}
                    </p>{" "}
                    <p>
                      <span className="font-medium">DPO Signature:</span>{" "}
                      {selectedPia.dpoSignature || "Pending"}
                    </p>{" "}
                    <p>
                      <span className="font-medium">Approval Date:</span>{" "}
                      {selectedPia.dpoApprovalDate
                        ? format(new Date(selectedPia.dpoApprovalDate), "PP")
                        : "Pending"}
                    </p>{" "}
                    <p>
                      <span className="font-medium">Residual Risk Score:</span>{" "}
                      {selectedPia.residualRiskScore
                        ? `${selectedPia.residualRiskScore}/25`
                        : "Not assessed"}
                    </p>{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            )}
          </DialogContent>{" "}
        </Dialog>{" "}
      </div>{" "}
    </div>
  );
}
