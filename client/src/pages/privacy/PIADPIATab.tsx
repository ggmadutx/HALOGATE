import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Shield,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Users,
  Lock,
  Scale,
  ChevronRight,
  Search,
  Building2,
  Globe,
  Download,
} from "lucide-react";
import { format } from "date-fns";
import type { PrivacyImpactAssessment, DataProtectionImpactAssessment } from "@shared/schema";
import { LegalReviewGate } from "@/components/compliance/LegalReviewGate";

// ── Status helpers ─────────────────────────────────────────────────────────────

const PIA_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  in_review: "In Review",
  approved: "Approved",
  approved_with_conditions: "Approved with Conditions",
  rejected: "Rejected",
  archived: "Archived",
};

const DPIA_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  in_review: "In Review",
  pending_dpo_approval: "Pending DPO",
  approved: "Approved",
  approved_with_conditions: "Approved with Conditions",
  rejected: "Rejected",
  requires_consultation: "Requires SA Consultation",
  archived: "Archived",
};

function statusVariant(status: string | null): "default" | "secondary" | "destructive" | "outline" {
  if (!status) return "secondary";
  if (status === "approved") return "default";
  if (status === "rejected") return "destructive";
  if (status === "in_review" || status === "pending_dpo_approval") return "outline";
  return "secondary";
}

function riskColor(score: number | null | undefined) {
  if (!score) return "text-muted-foreground";
  if (score >= 20) return "text-red-600 dark:text-red-400";
  if (score >= 12) return "text-amber-600 dark:text-amber-400";
  if (score >= 5) return "text-yellow-600 dark:text-yellow-400";
  return "text-emerald-600 dark:text-emerald-400";
}

function riskLabel(score: number | null | undefined) {
  if (!score) return "Not assessed";
  if (score >= 20) return "Very High";
  if (score >= 12) return "High";
  if (score >= 5) return "Medium";
  return "Low";
}

const LAWFUL_BASIS_OPTIONS = [
  { value: "consent", label: "Consent (Art. 6(1)(a))" },
  { value: "contract", label: "Contract (Art. 6(1)(b))" },
  { value: "legal_obligation", label: "Legal Obligation (Art. 6(1)(c))" },
  { value: "vital_interests", label: "Vital Interests (Art. 6(1)(d))" },
  { value: "public_task", label: "Public Task (Art. 6(1)(e))" },
  { value: "legitimate_interests", label: "Legitimate Interests (Art. 6(1)(f))" },
];

const HIGH_RISK_TRIGGERS = [
  { id: "automated_decision_making", label: "Automated decision-making / profiling" },
  { id: "large_scale_processing", label: "Large-scale processing of personal data" },
  { id: "systematic_monitoring", label: "Systematic monitoring of public areas" },
  { id: "sensitive_data", label: "Sensitive / special category data (Art. 9)" },
  { id: "new_technology", label: "Novel or innovative technology" },
  { id: "cross_border_transfer", label: "Cross-border data transfers" },
  { id: "vulnerable_subjects", label: "Processing data of vulnerable subjects" },
];

// ── PIA Create Form ────────────────────────────────────────────────────────────

function PIACreateSheet({
  open,
  onClose,
  existing,
}: {
  open: boolean;
  onClose: () => void;
  existing?: PrivacyImpactAssessment | null;
}) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState({
    projectName: existing?.projectName ?? "",
    projectDescription: existing?.projectDescription ?? "",
    necessityAnalysis: existing?.necessityAnalysis ?? "",
    proportionalityAnalysis: existing?.proportionalityAnalysis ?? "",
    checkMinimization: existing?.checkMinimization ?? false,
    checkEncryption: existing?.checkEncryption ?? false,
    checkAccessControl: existing?.checkAccessControl ?? false,
    checkDeletion: existing?.checkDeletion ?? false,
    checkOnChain: existing?.checkOnChain ?? false,
    consultationRequired: existing?.consultationRequired ?? false,
    status: (existing?.status ?? "draft") as string,
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      if (isEdit) {
        return apiRequest("PATCH", `/api/privacy-impact-assessments/${existing!.id}`, data);
      }
      return apiRequest("POST", "/api/privacy-impact-assessments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy-impact-assessments"] });
      toast({ title: isEdit ? "PIA updated" : "PIA created", description: form.projectName });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save PIA", variant: "destructive" });
    },
  });

  const set = (field: keyof typeof form, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const checksCompleted = [
    form.checkMinimization,
    form.checkEncryption,
    form.checkAccessControl,
    form.checkDeletion,
    form.checkOnChain,
  ].filter(Boolean).length;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle>{isEdit ? "Edit PIA" : "New Privacy Impact Assessment"}</SheetTitle>
          <SheetDescription>
            ISO 29100 & GDPR Article 35 aligned. Required before any high-risk processing activity.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          {/* Section 1 — Project Overview */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <FileText className="h-3.5 w-3.5" />
              <span>Project Overview</span>
            </div>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="pia-name">
                  Project / Processing Activity Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="pia-name"
                  value={form.projectName}
                  onChange={(e) => set("projectName", e.target.value)}
                  placeholder="e.g. Customer KYC data processing"
                  data-testid="input-pia-project-name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pia-desc">Description of Processing Activity</Label>
                <Textarea
                  id="pia-desc"
                  value={form.projectDescription}
                  onChange={(e) => set("projectDescription", e.target.value)}
                  placeholder="Describe what personal data is processed, how, and by whom..."
                  rows={3}
                  data-testid="textarea-pia-description"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pia-status">Status</Label>
                <Select value={form.status} onValueChange={(v) => set("status", v)}>
                  <SelectTrigger id="pia-status" data-testid="select-pia-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PIA_STATUS_LABELS).map(([v, l]) => (
                      <SelectItem key={v} value={v}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Section 2 — Necessity & Proportionality */}
          <div className="space-y-4 pt-2 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <Scale className="h-3.5 w-3.5" />
              <span>Necessity &amp; Proportionality</span>
            </div>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="pia-necessity">Why is this processing necessary?</Label>
                <Textarea
                  id="pia-necessity"
                  value={form.necessityAnalysis}
                  onChange={(e) => set("necessityAnalysis", e.target.value)}
                  placeholder="Explain why the processing is necessary to achieve the stated purpose..."
                  rows={2}
                  data-testid="textarea-pia-necessity"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pia-proportionality">
                  Is the processing proportionate to the purpose?
                </Label>
                <Textarea
                  id="pia-proportionality"
                  value={form.proportionalityAnalysis}
                  onChange={(e) => set("proportionalityAnalysis", e.target.value)}
                  placeholder="Explain why the scope and scale of processing is proportionate..."
                  rows={2}
                  data-testid="textarea-pia-proportionality"
                />
              </div>
            </div>
          </div>

          {/* Section 3 — Privacy Controls Checklist */}
          <div className="space-y-4 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Privacy Controls Checklist</span>
              </div>
              <span className="text-xs text-muted-foreground">{checksCompleted}/5 complete</span>
            </div>
            <Progress value={(checksCompleted / 5) * 100} className="h-1.5" />
            <div className="space-y-3 rounded-lg border border-border p-4 bg-muted/30">
              {[
                {
                  field: "checkMinimization" as const,
                  label: "Data minimisation applied",
                  description: "Only the minimum personal data necessary is collected",
                },
                {
                  field: "checkEncryption" as const,
                  label: "Encryption in transit & at rest",
                  description: "All personal data encrypted using current standards",
                },
                {
                  field: "checkAccessControl" as const,
                  label: "Access controls in place",
                  description: "Role-based access with least-privilege principle applied",
                },
                {
                  field: "checkDeletion" as const,
                  label: "Retention & deletion policy",
                  description: "Clear retention periods and deletion procedures defined",
                },
                {
                  field: "checkOnChain" as const,
                  label: "On-chain data review",
                  description: "Immutable blockchain storage implications assessed",
                },
              ].map(({ field, label, description }) => (
                <div key={field} className="flex items-start gap-3">
                  <Checkbox
                    id={`pia-${field}`}
                    checked={form[field] as boolean}
                    onCheckedChange={(c) => set(field, !!c)}
                    data-testid={`checkbox-pia-${field}`}
                  />
                  <div>
                    <label htmlFor={`pia-${field}`} className="text-sm font-medium cursor-pointer">
                      {label}
                    </label>
                    <p className="text-xs text-muted-foreground">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4 — DPO Consultation */}
          <div className="space-y-3 pt-2 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <Users className="h-3.5 w-3.5" />
              <span>DPO Consultation</span>
            </div>
            <div className="flex items-start gap-3 rounded-lg border border-border p-4 bg-muted/30">
              <Checkbox
                id="pia-consultation"
                checked={form.consultationRequired}
                onCheckedChange={(c) => set("consultationRequired", !!c)}
                data-testid="checkbox-pia-consultation"
              />
              <div>
                <label htmlFor="pia-consultation" className="text-sm font-medium cursor-pointer">
                  DPO consultation required
                </label>
                <p className="text-xs text-muted-foreground">
                  Check if this processing requires formal DPO sign-off before go-live
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              onClick={() => mutation.mutate(form)}
              disabled={!form.projectName || mutation.isPending}
              className="flex-1"
              data-testid="button-pia-save"
            >
              {mutation.isPending ? "Saving..." : isEdit ? "Update PIA" : "Create PIA"}
            </Button>
            <Button variant="outline" onClick={onClose} data-testid="button-pia-cancel">
              Cancel
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ── DPIA Create Form ───────────────────────────────────────────────────────────

function DPIACreateSheet({
  open,
  onClose,
  existing,
}: {
  open: boolean;
  onClose: () => void;
  existing?: DataProtectionImpactAssessment | null;
}) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState({
    projectName: existing?.projectName ?? "",
    processingDescription: existing?.processingDescription ?? "",
    processingPurposes: existing?.processingPurposes ?? "",
    lawfulBasis: existing?.lawfulBasis ?? "",
    lawfulBasisJustification: existing?.lawfulBasisJustification ?? "",
    specialCategoryData: existing?.specialCategoryData ?? false,
    specialCategoryJustification: existing?.specialCategoryJustification ?? "",
    automatedDecisionMaking: existing?.automatedDecisionMaking ?? false,
    profiling: existing?.profiling ?? false,
    necessityAssessment: existing?.necessityAssessment ?? "",
    proportionalityAssessment: existing?.proportionalityAssessment ?? "",
    crossBorderTransfer: existing?.crossBorderTransfer ?? false,
    transferSafeguards: existing?.transferSafeguards ?? "",
    dpoConsulted: existing?.dpoConsulted ?? false,
    supervisoryConsultationRequired: existing?.supervisoryConsultationRequired ?? false,
    residualRiskScore: existing?.residualRiskScore ?? (null as number | null),
    highRiskTriggers: (existing?.highRiskTriggers as string[] | null) ?? ([] as string[]),
    status: (existing?.status ?? "draft") as string,
  });

  const set = (field: keyof typeof form, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const toggleTrigger = (id: string) => {
    setForm((prev) => {
      const triggers = prev.highRiskTriggers as string[];
      return {
        ...prev,
        highRiskTriggers: triggers.includes(id)
          ? triggers.filter((t) => t !== id)
          : [...triggers, id],
      };
    });
  };

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      if (isEdit) {
        return apiRequest("PATCH", `/api/data-protection-impact-assessments/${existing!.id}`, data);
      }
      return apiRequest("POST", "/api/data-protection-impact-assessments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-protection-impact-assessments"] });
      toast({ title: isEdit ? "DPIA updated" : "DPIA created", description: form.projectName });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save DPIA", variant: "destructive" });
    },
  });

  const triggersSelected = (form.highRiskTriggers as string[]).length;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle>{isEdit ? "Edit DPIA" : "New Data Protection Impact Assessment"}</SheetTitle>
          <SheetDescription>
            GDPR Article 35 — mandatory for high-risk processing. Covers NDPA (Nigeria), POPIA
            (South Africa), and EU GDPR requirements.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          {/* Section 1 — Processing Description */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <FileText className="h-3.5 w-3.5" />
              <span>Processing Description — Art. 35(7)(a)</span>
            </div>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="dpia-name">
                  Processing Activity Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="dpia-name"
                  value={form.projectName}
                  onChange={(e) => set("projectName", e.target.value)}
                  placeholder="e.g. Biometric identity verification for cross-border KYC"
                  data-testid="input-dpia-project-name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dpia-desc">Description of Processing Operations</Label>
                <Textarea
                  id="dpia-desc"
                  value={form.processingDescription}
                  onChange={(e) => set("processingDescription", e.target.value)}
                  placeholder="Describe the nature, scope, context, and purposes of processing in detail..."
                  rows={3}
                  data-testid="textarea-dpia-description"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dpia-purposes">Purposes of Processing</Label>
                <Textarea
                  id="dpia-purposes"
                  value={form.processingPurposes}
                  onChange={(e) => set("processingPurposes", e.target.value)}
                  placeholder="What are the specific purposes for which personal data is processed?"
                  rows={2}
                  data-testid="textarea-dpia-purposes"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="dpia-lawful-basis">Lawful Basis (GDPR Art. 6)</Label>
                  <Select value={form.lawfulBasis} onValueChange={(v) => set("lawfulBasis", v)}>
                    <SelectTrigger id="dpia-lawful-basis" data-testid="select-dpia-lawful-basis">
                      <SelectValue placeholder="Select lawful basis..." />
                    </SelectTrigger>
                    <SelectContent>
                      {LAWFUL_BASIS_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="dpia-status">Status</Label>
                  <Select value={form.status} onValueChange={(v) => set("status", v)}>
                    <SelectTrigger id="dpia-status" data-testid="select-dpia-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(DPIA_STATUS_LABELS).map(([v, l]) => (
                        <SelectItem key={v} value={v}>
                          {l}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2 — High-Risk Triggers */}
          <div className="space-y-4 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>High-Risk Triggers — Art. 35(1)</span>
              </div>
              {triggersSelected > 0 && (
                <Badge variant="destructive" className="text-[10px]">
                  {triggersSelected} trigger{triggersSelected > 1 ? "s" : ""} identified
                </Badge>
              )}
            </div>
            <div className="rounded-lg border border-border p-4 bg-muted/30 space-y-3">
              {HIGH_RISK_TRIGGERS.map(({ id, label }) => (
                <div key={id} className="flex items-center gap-3">
                  <Checkbox
                    id={`dpia-trigger-${id}`}
                    checked={(form.highRiskTriggers as string[]).includes(id)}
                    onCheckedChange={() => toggleTrigger(id)}
                    data-testid={`checkbox-dpia-trigger-${id}`}
                  />
                  <label htmlFor={`dpia-trigger-${id}`} className="text-sm cursor-pointer">
                    {label}
                  </label>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-lg border border-border p-3 bg-muted/30">
                <Checkbox
                  id="dpia-special-cat"
                  checked={form.specialCategoryData}
                  onCheckedChange={(c) => set("specialCategoryData", !!c)}
                  data-testid="checkbox-dpia-special-category"
                />
                <div>
                  <label htmlFor="dpia-special-cat" className="text-sm font-medium cursor-pointer">
                    Special category data involved (Art. 9)
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Health, biometric, racial/ethnic origin, religion, political opinion, etc.
                  </p>
                </div>
              </div>
              {form.specialCategoryData && (
                <div className="space-y-1.5">
                  <Label htmlFor="dpia-special-just">
                    Justification for processing special category data
                  </Label>
                  <Textarea
                    id="dpia-special-just"
                    value={form.specialCategoryJustification}
                    onChange={(e) => set("specialCategoryJustification", e.target.value)}
                    placeholder="Specify the Art. 9(2) exception relied upon..."
                    rows={2}
                    data-testid="textarea-dpia-special-justification"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Section 3 — Necessity & Proportionality */}
          <div className="space-y-4 pt-2 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <Scale className="h-3.5 w-3.5" />
              <span>Necessity &amp; Proportionality — Art. 35(7)(b)</span>
            </div>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="dpia-necessity">Necessity assessment</Label>
                <Textarea
                  id="dpia-necessity"
                  value={form.necessityAssessment}
                  onChange={(e) => set("necessityAssessment", e.target.value)}
                  placeholder="Why is this processing necessary to achieve the purpose?"
                  rows={2}
                  data-testid="textarea-dpia-necessity"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dpia-proportionality">Proportionality assessment</Label>
                <Textarea
                  id="dpia-proportionality"
                  value={form.proportionalityAssessment}
                  onChange={(e) => set("proportionalityAssessment", e.target.value)}
                  placeholder="Why is the scope of processing proportionate to the purpose?"
                  rows={2}
                  data-testid="textarea-dpia-proportionality"
                />
              </div>
            </div>
          </div>

          {/* Section 4 — Cross-Border */}
          <div className="space-y-3 pt-2 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <Globe className="h-3.5 w-3.5" />
              <span>Cross-Border Transfers</span>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border p-3 bg-muted/30">
              <Checkbox
                id="dpia-cross-border"
                checked={form.crossBorderTransfer}
                onCheckedChange={(c) => set("crossBorderTransfer", !!c)}
                data-testid="checkbox-dpia-cross-border"
              />
              <div>
                <label htmlFor="dpia-cross-border" className="text-sm font-medium cursor-pointer">
                  Cross-border data transfers involved
                </label>
                <p className="text-xs text-muted-foreground">
                  Africa → EU, EU → US, or any other jurisdiction transfer
                </p>
              </div>
            </div>
            {form.crossBorderTransfer && (
              <div className="space-y-1.5">
                <Label htmlFor="dpia-transfer-safeguards">
                  Transfer safeguards (SCCs, adequacy decision, BCRs...)
                </Label>
                <Textarea
                  id="dpia-transfer-safeguards"
                  value={form.transferSafeguards}
                  onChange={(e) => set("transferSafeguards", e.target.value)}
                  placeholder="Describe the transfer mechanism and any supplementary measures applied..."
                  rows={2}
                  data-testid="textarea-dpia-transfer-safeguards"
                />
              </div>
            )}
          </div>

          {/* Section 5 — Residual Risk & Consultation */}
          <div className="space-y-4 pt-2 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <Shield className="h-3.5 w-3.5" />
              <span>Residual Risk &amp; Consultation</span>
            </div>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="dpia-risk-score">
                  Residual risk score (1–25 after mitigations)
                </Label>
                <Input
                  id="dpia-risk-score"
                  type="number"
                  min={1}
                  max={25}
                  value={form.residualRiskScore ?? ""}
                  onChange={(e) =>
                    set("residualRiskScore", e.target.value ? parseInt(e.target.value) : null)
                  }
                  placeholder="e.g. 8"
                  data-testid="input-dpia-residual-risk"
                />
                {form.residualRiskScore && (
                  <p className={`text-xs font-medium ${riskColor(form.residualRiskScore)}`}>
                    {riskLabel(form.residualRiskScore)} risk
                  </p>
                )}
              </div>
              <div className="space-y-2">
                {[
                  {
                    field: "dpoConsulted" as const,
                    label: "DPO consulted",
                    desc: "Data Protection Officer has reviewed this assessment",
                  },
                  {
                    field: "supervisoryConsultationRequired" as const,
                    label: "Supervisory authority consultation required (Art. 36)",
                    desc: "Required when residual risk remains high after all mitigations",
                  },
                ].map(({ field, label, desc }) => (
                  <div
                    key={field}
                    className="flex items-start gap-3 rounded-lg border border-border p-3 bg-muted/30"
                  >
                    <Checkbox
                      id={`dpia-${field}`}
                      checked={form[field] as boolean}
                      onCheckedChange={(c) => set(field, !!c)}
                      data-testid={`checkbox-dpia-${field}`}
                    />
                    <div>
                      <label
                        htmlFor={`dpia-${field}`}
                        className="text-sm font-medium cursor-pointer"
                      >
                        {label}
                      </label>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              onClick={() => mutation.mutate(form)}
              disabled={!form.projectName || mutation.isPending}
              className="flex-1"
              data-testid="button-dpia-save"
            >
              {mutation.isPending ? "Saving..." : isEdit ? "Update DPIA" : "Create DPIA"}
            </Button>
            <Button variant="outline" onClick={onClose} data-testid="button-dpia-cancel">
              Cancel
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ── Main Tab Component ─────────────────────────────────────────────────────────

export default function PIADPIATab() {
  const { toast } = useToast();
  const [view, setView] = useState<"pia" | "dpia">("pia");
  const [piaSheetOpen, setPiaSheetOpen] = useState(false);
  const [dpiaSheetOpen, setDpiaSheetOpen] = useState(false);
  const [selectedPia, setSelectedPia] = useState<PrivacyImpactAssessment | null>(null);
  const [selectedDpia, setSelectedDpia] = useState<DataProtectionImpactAssessment | null>(null);
  const [search, setSearch] = useState("");

  // Export Gate State
  const [gateOpen, setGateOpen] = useState(false);
  const [assessmentToExport, setAssessmentToExport] = useState<{ id: string; name: string } | null>(
    null,
  );

  const { data: pias = [], isLoading: piasLoading } = useQuery<PrivacyImpactAssessment[]>({
    queryKey: ["/api/privacy-impact-assessments"],
  });

  const { data: dpias = [], isLoading: dpiasLoading } = useQuery<DataProtectionImpactAssessment[]>({
    queryKey: ["/api/data-protection-impact-assessments"],
  });

  const handleExportRequest = (dpia: DataProtectionImpactAssessment) => {
    setAssessmentToExport({ id: dpia.id, name: dpia.projectName });
    setGateOpen(true);
  };

  const handleExportConfirm = (attestationId: string) => {
    setGateOpen(false);
    if (!assessmentToExport) return;

    window.location.href = `/api/compliance-export/export/gdpr-dpia/${assessmentToExport.id}`;

    toast({
      title: "Export Started",
      description: "Your authorized GDPR DPIA document is being generated.",
    });
  };

  const filteredPias = pias.filter(
    (p) => !search || p.projectName.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredDpias = dpias.filter(
    (d) => !search || d.projectName.toLowerCase().includes(search.toLowerCase()),
  );

  const isLoading = view === "pia" ? piasLoading : dpiasLoading;

  return (
    <div className="space-y-5" data-testid="tab-pia-dpia">
      {/* Header + controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">
            Privacy &amp; Data Protection Impact Assessments
          </h2>
          <p className="text-sm text-muted-foreground">
            GDPR Art. 35 · NDPA · POPIA — mandatory before high-risk processing goes live
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => {
              setSelectedPia(null);
              if (view === "pia") setPiaSheetOpen(true);
              else setDpiaSheetOpen(true);
            }}
            data-testid="button-new-assessment"
          >
            <Plus className="h-4 w-4 mr-1" />
            New {view === "pia" ? "PIA" : "DPIA"}
          </Button>
        </div>
      </div>

      {/* PIA / DPIA toggle */}
      <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
        <button
          onClick={() => setView("pia")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            view === "pia"
              ? "bg-background shadow-sm text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
          data-testid="toggle-pia"
        >
          PIA
          <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">({pias.length})</span>
        </button>
        <button
          onClick={() => setView("dpia")}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            view === "dpia"
              ? "bg-background shadow-sm text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
          data-testid="toggle-dpia"
        >
          DPIA
          <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">
            ({dpias.length})
          </span>
        </button>
      </div>

      {/* Type explainer */}
      {view === "pia" ? (
        <div className="rounded-lg border border-border bg-muted/30 p-4 flex gap-3">
          <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium">Privacy Impact Assessment (PIA)</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Broad assessment aligned with ISO 29100 and NIST. Covers data lifecycle, compliance
              controls, necessity, and DPO sign-off. Required for any significant new processing
              activity. Use this before a DPIA if you're unsure whether GDPR Art. 35 is triggered.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 flex gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
              Data Protection Impact Assessment (DPIA)
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Mandatory under GDPR Article 35 for high-risk processing — including large-scale
              profiling, biometric data, systematic monitoring, and novel technology. Also required
              under NDPA (Nigeria) and POPIA (South Africa) for equivalent activities. Supervisory
              authority consultation (Art. 36) required if residual risk remains high.
            </p>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative w-full sm:w-72">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${view === "pia" ? "PIAs" : "DPIAs"}...`}
          className="pl-8"
          data-testid="input-assessment-search"
        />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : view === "pia" ? (
            filteredPias.length === 0 ? (
              <EmptyState
                type="pia"
                onNew={() => {
                  setSelectedPia(null);
                  setPiaSheetOpen(true);
                }}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Assessment</TableHead>
                    <TableHead className="hidden sm:table-cell">Number</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden md:table-cell">DPO Required</TableHead>
                    <TableHead className="hidden lg:table-cell">Created</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPias.map((pia) => (
                    <TableRow
                      key={pia.id}
                      className="cursor-pointer hover:bg-accent/50"
                      onClick={() => {
                        setSelectedPia(pia);
                        setPiaSheetOpen(true);
                      }}
                      data-testid={`row-pia-${pia.id}`}
                    >
                      <TableCell>
                        <p className="text-sm font-medium truncate max-w-[240px]">
                          {pia.projectName}
                        </p>
                        {pia.projectDescription && (
                          <p className="text-xs text-muted-foreground truncate max-w-[240px]">
                            {pia.projectDescription}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="text-xs font-mono text-muted-foreground">
                          {pia.assessmentNumber}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant(pia.status)} className="text-xs">
                          {PIA_STATUS_LABELS[pia.status ?? "draft"] ?? pia.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {pia.consultationRequired ? (
                          <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                            <AlertTriangle className="h-3 w-3" /> Required
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-xs text-muted-foreground">
                        {pia.createdAt ? format(new Date(pia.createdAt), "dd MMM yyyy") : "—"}
                      </TableCell>
                      <TableCell>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          ) : filteredDpias.length === 0 ? (
            <EmptyState
              type="dpia"
              onNew={() => {
                setSelectedDpia(null);
                setDpiaSheetOpen(true);
              }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assessment</TableHead>
                  <TableHead className="hidden sm:table-cell">Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Residual Risk</TableHead>
                  <TableHead className="hidden md:table-cell">DPO</TableHead>
                  <TableHead className="hidden lg:table-cell">Created</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDpias.map((dpia) => (
                  <TableRow
                    key={dpia.id}
                    className="cursor-pointer hover:bg-accent/50"
                    onClick={() => {
                      setSelectedDpia(dpia);
                      setDpiaSheetOpen(true);
                    }}
                    data-testid={`row-dpia-${dpia.id}`}
                  >
                    <TableCell>
                      <p className="text-sm font-medium truncate max-w-[240px]">
                        {dpia.projectName}
                      </p>
                      {dpia.processingDescription && (
                        <p className="text-xs text-muted-foreground truncate max-w-[240px]">
                          {dpia.processingDescription}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="text-xs font-mono text-muted-foreground">
                        {dpia.assessmentNumber}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(dpia.status)} className="text-xs">
                        {DPIA_STATUS_LABELS[dpia.status ?? "draft"] ?? dpia.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span
                        className={`text-xs font-semibold ${riskColor(dpia.residualRiskScore)}`}
                      >
                        {dpia.residualRiskScore
                          ? `${dpia.residualRiskScore}/25 — ${riskLabel(dpia.residualRiskScore)}`
                          : "Not assessed"}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {dpia.dpoConsulted ? (
                        <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" /> Consulted
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Pending</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-xs text-muted-foreground">
                      {dpia.createdAt ? format(new Date(dpia.createdAt), "dd MMM yyyy") : "—"}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDpia(dpia);
                          setDpiaSheetOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" /> View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-primary border-primary/20 hover:bg-primary/5"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExportRequest(dpia);
                        }}
                      >
                        <Download className="h-4 w-4 mr-1" /> Export
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Sheets */}
      <PIACreateSheet
        open={piaSheetOpen}
        onClose={() => {
          setPiaSheetOpen(false);
          setSelectedPia(null);
        }}
        existing={selectedPia}
      />
      <DPIACreateSheet
        open={dpiaSheetOpen}
        onClose={() => {
          setDpiaSheetOpen(false);
          setSelectedDpia(null);
        }}
        existing={selectedDpia}
      />

      <LegalReviewGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onConfirm={handleExportConfirm}
        assessmentType="gdpr-dpia"
        assessmentId={assessmentToExport?.id || ""}
        assessmentName={assessmentToExport?.name || "DPIA"}
      />
    </div>
  );
}

function EmptyState({ type, onNew }: { type: "pia" | "dpia"; onNew: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center px-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
        {type === "dpia" ? (
          <ShieldAlert className="h-6 w-6 text-primary" />
        ) : (
          <Shield className="h-6 w-6 text-primary" />
        )}
      </div>
      <p className="text-sm font-semibold mb-1">
        No {type === "pia" ? "Privacy Impact Assessments" : "Data Protection Impact Assessments"}{" "}
        yet
      </p>
      <p className="text-xs text-muted-foreground max-w-sm mb-4">
        {type === "pia"
          ? "Create a PIA before launching any significant new processing activity involving personal data."
          : "A DPIA is mandatory under GDPR Article 35 for any high-risk processing — biometrics, large-scale profiling, or novel technology."}
      </p>
      <Button size="sm" onClick={onNew} data-testid={`button-empty-new-${type}`}>
        <Plus className="h-4 w-4 mr-1.5" />
        Create first {type.toUpperCase()}
      </Button>
    </div>
  );
}
