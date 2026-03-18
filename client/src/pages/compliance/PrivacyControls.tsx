import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  Shield,
  ShieldCheck,
  ShieldX,
  ShieldAlert,
  Key,
  Code,
  Lock,
  Users,
  FileText,
  Building2,
  Plus,
  Upload,
  CheckCircle,
  AlertCircle,
  Clock,
  RefreshCw,
  Search,
  Eye,
  Download,
  Trash2,
  CheckCircle2,
  XCircle,
  Calendar,
  File,
  AlertTriangle,
} from "lucide-react";
import { format } from "date-fns";
import type { PrivacyControl, ControlEvidence } from "@shared/schema";
import { z } from "zod";
import {
  type ImplementationStatus,
  type EvidenceReviewStatus,
  getImplementationBadgeVariant,
  getEvidenceReviewBadgeVariant,
  getImplementationLabel,
  getEvidenceReviewLabel,
} from "@shared/status-enums";

const domainConfig: Record<string, { label: string; icon: typeof Shield; description: string }> = {
  governance: { label: "Governance & Program Management", icon: Building2, description: "How the organization thinks about privacy" },
  technical_privacy: { label: "Data Lifecycle & Technical Privacy", icon: Key, description: "How the Vault and Shredder function" },
  individual_rights: { label: "Individual Rights", icon: Users, description: "How users interact with their data" },
  security_incident: { label: "Security & Incident Response", icon: Shield, description: "Protecting the Gate from breaches" },
  data_minimization: { label: "Data Minimization", icon: Key, description: "Crypto-Shredding Architecture" },
  code_security: { label: "Code Security", icon: Code, description: "Privacy Linter for CI/CD" },
  key_management: { label: "Key Management", icon: Lock, description: "HSM Enforcement" },
  access_control: { label: "Access Control", icon: Users, description: "Just-In-Time Access" },
  logging: { label: "Logging", icon: FileText, description: "PII Log Scrubber" },
  vendor_risk: { label: "Vendor Risk", icon: Building2, description: "Third-Party Data Boundary" },
};

const frequencyLabels: Record<string, string> = {
  continuous: "Continuous",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  annually: "Annually",
  per_request: "Per Request",
};

const artifactTypeLabels: Record<string, string> = {
  screenshot: "Screenshot",
  policy_document: "Policy Document",
  log_export: "Log Export",
  config_file: "Configuration File",
  training_cert: "Training Certificate",
  audit_report: "Audit Report",
  other: "Other",
};

const evidenceFormSchema = z.object({
  artifactName: z.string().min(1, "Artifact name is required"),
  artifactType: z.enum(["screenshot", "policy_document", "log_export", "config_file", "training_cert", "audit_report", "other"]),
  description: z.string().optional(),
  artifactPath: z.string().optional(),
  expiresAt: z.string().optional(),
});

type EvidenceFormData = z.infer<typeof evidenceFormSchema>;

function getEvidenceStatus(evidence: ControlEvidence): "pending" | "verified" | "expired" | "rejected" {
  if (evidence.expiresAt && new Date(evidence.expiresAt) < new Date()) {
    return "expired";
  }
  if (evidence.verifiedAt) {
    return "verified";
  }
  return "pending";
}

const evidenceIconMap: Record<string, typeof CheckCircle> = {
  pending: Clock,
  verified: CheckCircle2,
  expired: AlertTriangle,
  rejected: XCircle,
};

const statusIconMap: Record<string, typeof ShieldCheck> = {
  not_implemented: ShieldX,
  in_progress: ShieldAlert,
  implemented: Shield,
  verified: ShieldCheck,
};

export default function PrivacyControls() {
  const [selectedControl, setSelectedControl] = useState<PrivacyControl | null>(null);
  const [isEvidenceDialogOpen, setIsEvidenceDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteEvidenceId, setDeleteEvidenceId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const { data: controls, isLoading } = useQuery<PrivacyControl[]>({
    queryKey: ["/api/privacy-controls"],
  });

  const seedMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/privacy-controls/seed/comprehensive", {});
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-controls"] });
      toast({
        title: "Privacy Controls Matrix Seeded",
        description: `Added ${data.added} industry-standard controls across ${Object.keys(data.byDomain || {}).length} domains (NIST, ISO 27701, SOC 2, Big 4).`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to seed controls. They may already exist.",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest("PATCH", `/api/privacy-controls/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-controls"] });
      toast({
        title: "Status Updated",
        description: "Control status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update status.",
        variant: "destructive",
      });
    },
  });

  const evidenceForm = useForm<EvidenceFormData>({
    resolver: zodResolver(evidenceFormSchema),
    defaultValues: {
      artifactName: "",
      description: "",
      artifactType: "other",
      artifactPath: "",
      expiresAt: "",
    },
  });

  const addEvidenceMutation = useMutation({
    mutationFn: async (data: EvidenceFormData) => {
      if (!selectedControl) throw new Error("No control selected");
      const payload: any = {
        artifactName: data.artifactName,
        artifactType: data.artifactType,
        description: data.description || "",
      };
      if (selectedFile) {
        payload.artifactPath = `mock://evidence/${selectedControl.controlId}/${Date.now()}_${selectedFile.name}`;
      } else if (data.artifactPath) {
        payload.artifactPath = data.artifactPath;
      }
      if (data.expiresAt) {
        payload.expiresAt = new Date(data.expiresAt).toISOString();
      }
      return apiRequest("POST", `/api/privacy-controls/${selectedControl.id}/evidence`, payload);
    },
    onSuccess: () => {
      if (selectedControl) {
        queryClient.invalidateQueries({ queryKey: ["/api/privacy-controls", selectedControl.id, "evidence"] });
      }
      setIsEvidenceDialogOpen(false);
      evidenceForm.reset();
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      toast({
        title: "Evidence Uploaded",
        description: "Evidence artifact has been recorded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to upload evidence.",
        variant: "destructive",
      });
    },
  });

  const deleteEvidenceMutation = useMutation({
    mutationFn: async (evidenceId: string) => {
      return apiRequest("DELETE", `/api/control-evidence/${evidenceId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-controls"] });
      setDeleteEvidenceId(null);
      toast({
        title: "Evidence Deleted",
        description: "Evidence artifact has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete evidence.",
        variant: "destructive",
      });
    },
  });

  const verifyEvidenceMutation = useMutation({
    mutationFn: async (evidenceId: string) => {
      return apiRequest("PATCH", `/api/control-evidence/${evidenceId}`, { verifiedBy: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-controls"] });
      toast({
        title: "Evidence Verified",
        description: "Evidence has been verified successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to verify evidence.",
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!evidenceForm.getValues("artifactName")) {
        evidenceForm.setValue("artifactName", file.name);
      }
    }
  };

  const filteredControls = controls?.filter(control =>
    control.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    control.controlId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    control.domain.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const calculateComplianceScore = () => {
    if (!controls || controls.length === 0) return 0;
    const verified = controls.filter(c => c.status === "verified").length;
    const implemented = controls.filter(c => c.status === "implemented").length;
    return Math.round(((verified * 1 + implemented * 0.5) / controls.length) * 100);
  };

  const getStatusCounts = () => {
    if (!controls) return { verified: 0, implemented: 0, in_progress: 0, not_implemented: 0 };
    return {
      verified: controls.filter(c => c.status === "verified").length,
      implemented: controls.filter(c => c.status === "implemented").length,
      in_progress: controls.filter(c => c.status === "in_progress").length,
      not_implemented: controls.filter(c => c.status === "not_implemented").length,
    };
  };

  const statusCounts = getStatusCounts();
  const complianceScore = calculateComplianceScore();

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Privacy Controls Matrix</h1>
          <p className="text-muted-foreground">
            Technical controls for SOC 2 Type II, ISO 27701, and GDPR Article 25 compliance
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(!controls || controls.length === 0) && (
            <Button
              onClick={() => seedMutation.mutate()}
              disabled={seedMutation.isPending}
              data-testid="button-seed-controls"
            >
              {seedMutation.isPending ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Plus className="h-4 w-4 mr-2" />
              )}
              Initialize Controls
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-compliance-score">{complianceScore}%</div>
            <Progress value={complianceScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-verified-count">{statusCounts.verified}</div>
            <p className="text-xs text-muted-foreground">Fully compliant controls</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-progress-count">
              {statusCounts.in_progress + statusCounts.implemented}
            </div>
            <p className="text-xs text-muted-foreground">Being implemented</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Not Started</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-not-started-count">{statusCounts.not_implemented}</div>
            <p className="text-xs text-muted-foreground">Pending implementation</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle>Control Domains</CardTitle>
              <CardDescription>
                Six technical control domains covering privacy-by-design requirements
              </CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search controls..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
                data-testid="input-search-controls"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!filteredControls || filteredControls.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No privacy controls found.</p>
              <p className="text-sm">Click "Initialize Controls" to set up the default control framework.</p>
            </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {filteredControls.map((control) => {
                const domain = domainConfig[control.domain] || { label: control.domain, icon: Shield, description: "" };
                const statusValue = (control.status as ImplementationStatus) || "not_implemented";
                const statusVariant = getImplementationBadgeVariant(statusValue);
                const statusLabel = getImplementationLabel(statusValue);
                const DomainIcon = domain.icon;
                const StatusIcon = statusIconMap[control.status || "not_implemented"] || ShieldX;

                return (
                  <AccordionItem key={control.id} value={control.id} data-testid={`accordion-control-${control.controlId}`}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-4 text-left flex-1">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                          <DomainIcon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm text-muted-foreground">{control.controlId}</span>
                            <span className="font-medium">{control.title}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {domain.label}
                            </Badge>
                            <Badge variant={statusVariant} className="text-xs">
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusLabel}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {frequencyLabels[control.frequency]}
                            </Badge>
                            <EvidenceCountBadge controlId={control.id} />
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="pl-14 space-y-4">
                        <p className="text-sm text-muted-foreground">{control.description}</p>
                        
                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <h4 className="text-sm font-medium mb-2">Required Evidence</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {(control.evidenceRequired || []).map((evidence, idx) => (
                                <li key={idx} className="flex items-center gap-2">
                                  <FileText className="h-3 w-3" />
                                  {evidence}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="text-sm font-medium mb-2">Compliance Frameworks</h4>
                            <div className="flex flex-wrap gap-1">
                              <Badge variant="secondary" className="text-xs">SOC 2 Type II</Badge>
                              <Badge variant="secondary" className="text-xs">ISO 27701</Badge>
                              <Badge variant="secondary" className="text-xs">GDPR Art. 25</Badge>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                          <Select
                            value={control.status || "not_implemented"}
                            onValueChange={(value) => updateStatusMutation.mutate({ id: control.id, status: value })}
                          >
                            <SelectTrigger className="w-40" data-testid={`select-status-${control.controlId}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="not_implemented">Not Implemented</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="implemented">Implemented</SelectItem>
                              <SelectItem value="verified">Verified</SelectItem>
                            </SelectContent>
                          </Select>

                          <Dialog open={isEvidenceDialogOpen && selectedControl?.id === control.id} onOpenChange={(open) => {
                            setIsEvidenceDialogOpen(open);
                            if (open) {
                              setSelectedControl(control);
                              setSelectedFile(null);
                              evidenceForm.reset();
                            }
                          }}>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedControl(control)}
                                data-testid={`button-upload-evidence-${control.controlId}`}
                              >
                                <Upload className="h-4 w-4 mr-2" />
                                Upload Evidence
                              </Button>
                            </DialogTrigger>
                            <DialogContent data-testid="dialog-upload-evidence">
                              <DialogHeader>
                                <DialogTitle>Upload Evidence for {control.controlId}</DialogTitle>
                                <DialogDescription>
                                  Upload or link evidence artifacts to demonstrate compliance for this control
                                </DialogDescription>
                              </DialogHeader>
                              <Form {...evidenceForm}>
                                <form onSubmit={evidenceForm.handleSubmit((data) => addEvidenceMutation.mutate(data))} className="space-y-4">
                                  <div className="space-y-2">
                                    <FormLabel>Select File</FormLabel>
                                    <div className="border-2 border-dashed rounded-md p-4 text-center">
                                      <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg,.txt,.csv"
                                        className="hidden"
                                        data-testid="input-evidence-file"
                                        id="evidence-file-input"
                                      />
                                      <label htmlFor="evidence-file-input" className="cursor-pointer">
                                        <div className="flex flex-col items-center gap-2">
                                          <File className="h-8 w-8 text-muted-foreground" />
                                          {selectedFile ? (
                                            <div className="text-sm">
                                              <span className="font-medium">{selectedFile.name}</span>
                                              <span className="text-muted-foreground ml-2">
                                                ({(selectedFile.size / 1024).toFixed(1)} KB)
                                              </span>
                                            </div>
                                          ) : (
                                            <div className="text-sm text-muted-foreground">
                                              Drag and drop or click to upload supporting evidence<br />
                                              <span className="text-xs">Accepted formats: PDF, DOCX, XLSX, PNG, JPG, TXT, CSV</span>
                                            </div>
                                          )}
                                        </div>
                                      </label>
                                    </div>
                                  </div>

                                  <FormField
                                    control={evidenceForm.control}
                                    name="artifactName"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Artifact Name</FormLabel>
                                        <FormControl>
                                          <Input {...field} placeholder="e.g., Data Protection Policy v2.0" data-testid="input-evidence-name" />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />

                                  <FormField
                                    control={evidenceForm.control}
                                    name="artifactType"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Artifact Type</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                          <FormControl>
                                            <SelectTrigger data-testid="select-artifact-type">
                                              <SelectValue />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            <SelectItem value="screenshot">Screenshot</SelectItem>
                                            <SelectItem value="policy_document">Policy Document</SelectItem>
                                            <SelectItem value="log_export">Log Export</SelectItem>
                                            <SelectItem value="config_file">Configuration File</SelectItem>
                                            <SelectItem value="training_cert">Training Certificate</SelectItem>
                                            <SelectItem value="audit_report">Audit Report</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />

                                  <FormField
                                    control={evidenceForm.control}
                                    name="description"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Description</FormLabel>
                                        <FormControl>
                                          <Textarea {...field} placeholder="Describe what this evidence demonstrates..." data-testid="input-evidence-description" />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />

                                  <FormField
                                    control={evidenceForm.control}
                                    name="expiresAt"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Expiration Date (Optional)</FormLabel>
                                        <FormControl>
                                          <Input type="date" {...field} data-testid="input-evidence-expiration" />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />

                                  <DialogFooter>
                                    <Button type="button" variant="outline" onClick={() => setIsEvidenceDialogOpen(false)}>
                                      Cancel
                                    </Button>
                                    <Button type="submit" disabled={addEvidenceMutation.isPending} data-testid="button-submit-evidence">
                                      {addEvidenceMutation.isPending ? (
                                        <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                                      ) : (
                                        <Upload className="h-4 w-4 mr-2" />
                                      )}
                                      Upload Evidence
                                    </Button>
                                  </DialogFooter>
                                </form>
                              </Form>
                            </DialogContent>
                          </Dialog>
                        </div>

                        <EvidenceListView 
                          controlId={control.id} 
                          onDelete={(id) => setDeleteEvidenceId(id)}
                          onVerify={(id) => verifyEvidenceMutation.mutate(id)}
                        />

                        {control.lastAssessedAt && (
                          <p className="text-xs text-muted-foreground">
                            Last assessed: {format(new Date(control.lastAssessedAt), "MMM d, yyyy")}
                          </p>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteEvidenceId} onOpenChange={() => setDeleteEvidenceId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Evidence</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this evidence? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteEvidenceId && deleteEvidenceMutation.mutate(deleteEvidenceId)}
              className="bg-destructive text-destructive-foreground"
            >
              {deleteEvidenceMutation.isPending ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EvidenceCountBadge({ controlId }: { controlId: string }) {
  const { data: evidence, isLoading } = useQuery<ControlEvidence[]>({
    queryKey: ["/api/privacy-controls", controlId, "evidence"],
    queryFn: async () => {
      const response = await fetch(`/api/privacy-controls/${controlId}/evidence`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch evidence");
      return response.json();
    },
  });

  if (isLoading) {
    return <Skeleton className="h-5 w-20" />;
  }

  const count = evidence?.length || 0;
  const hasVerified = evidence?.some(e => getEvidenceStatus(e) === "verified");
  const hasExpired = evidence?.some(e => getEvidenceStatus(e) === "expired");

  if (count === 0) {
    return (
      <Badge 
        variant="outline" 
        className="text-xs text-amber-600 border-amber-300 dark:text-amber-400 dark:border-amber-700"
        data-testid={`badge-evidence-count-${controlId}`}
      >
        <AlertTriangle className="h-3 w-3 mr-1" />
        No Evidence
      </Badge>
    );
  }

  return (
    <Badge 
      variant="secondary" 
      className={`text-xs ${hasExpired ? "text-red-600 dark:text-red-400" : hasVerified ? "text-green-600 dark:text-green-400" : ""}`}
      data-testid={`badge-evidence-count-${controlId}`}
    >
      <FileText className="h-3 w-3 mr-1" />
      {count} Evidence
    </Badge>
  );
}

function EvidenceListView({ 
  controlId,
  onDelete,
  onVerify,
}: { 
  controlId: string;
  onDelete: (id: string) => void;
  onVerify: (id: string) => void;
}) {
  const { toast } = useToast();
  const { data: evidence, isLoading } = useQuery<ControlEvidence[]>({
    queryKey: ["/api/privacy-controls", controlId, "evidence"],
    queryFn: async () => {
      const response = await fetch(`/api/privacy-controls/${controlId}/evidence`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch evidence");
      return response.json();
    },
  });

  if (isLoading) {
    return <Skeleton className="h-24 w-full" />;
  }

  if (!evidence || evidence.length === 0) {
    return null;
  }

  return (
    <div className="mt-4" data-testid={`list-evidence-${controlId}`}>
      <h4 className="text-sm font-medium mb-2">Uploaded Evidence</h4>
      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Artifact Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Upload Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {evidence.map((item) => {
              const status = getEvidenceStatus(item);
              const statusVariant = getEvidenceReviewBadgeVariant(status as EvidenceReviewStatus);
              const statusLabel = getEvidenceReviewLabel(status as EvidenceReviewStatus);
              const StatusIcon = evidenceIconMap[status];

              return (
                <TableRow key={item.id} data-testid={`row-evidence-${item.id}`}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <File className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{item.artifactName}</div>
                        {item.description && (
                          <div className="text-xs text-muted-foreground truncate max-w-xs">
                            {item.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {artifactTypeLabels[item.artifactType] || item.artifactType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {item.createdAt ? format(new Date(item.createdAt), "MMM d, yyyy") : "N/A"}
                    {item.expiresAt && (
                      <div className="text-xs flex items-center gap-1 mt-1">
                        <Calendar className="h-3 w-3" />
                        Expires: {format(new Date(item.expiresAt), "MMM d, yyyy")}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={statusVariant}
                      className="text-xs"
                      data-testid={`badge-evidence-status-${status}`}
                    >
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {statusLabel}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {item.artifactPath && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View"
                            data-testid={`button-view-evidence-${item.id}`}
                            onClick={() => window.open(item.artifactPath || "", "_blank")}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Download"
                            data-testid={`button-download-evidence-${item.id}`}
                            onClick={() => toast({ title: "Downloading", description: `Downloading evidence file: ${item.fileName}` })}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {status === "pending" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Verify"
                          onClick={() => onVerify(item.id)}
                          data-testid={`button-verify-evidence-${item.id}`}
                        >
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Delete"
                        onClick={() => onDelete(item.id)}
                        data-testid={`button-delete-evidence-${item.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
