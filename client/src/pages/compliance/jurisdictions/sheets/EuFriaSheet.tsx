import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Loader2, Save, FileText, Scale, User, ShieldCheck } from "lucide-react";
import type {
  EuFriaAssessment,
  AiImpactAssessment,
  DataProtectionImpactAssessment,
} from "@shared/schema";

interface EuFriaSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: EuFriaAssessment | null;
  aiias: AiImpactAssessment[];
  dpias: DataProtectionImpactAssessment[];
}

export default function EuFriaSheet({ open, onClose, existing, aiias, dpias }: EuFriaSheetProps) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState<Partial<EuFriaAssessment>>({
    aiiaId: "",
    dpiaId: "",
    projectName: "",
    processingDescription: "",
    stakeholderImpacts: {} as any,
    rightsImpacts: {} as any,
    environmentalImpact: "",
    democracyImpact: "",
    ruleOfLawImpact: "",
    mitigationMeasures: "",
    status: "draft",
  });

  useEffect(() => {
    if (existing) {
      setForm(existing);
    } else {
      setForm({
        aiiaId: "",
        dpiaId: "",
        intendedPurpose: "",
        deploymentContext: "",
        affectedGroups: "",
        likelyImpact: "",
        specificImpactVulnerable: "",
        humanOversightMeasures: "",
        remedyMeasures: "",
        status: "draft",
      });
    }
  }, [existing, open]);

  const prePopulateMutation = useMutation({
    mutationFn: async (params: { aiiaId?: string; dpiaId?: string }) => {
      const res = await apiRequest("POST", "/api/jurisdictional/eu-fria/pre-populate", params);
      return res.json();
    },
    onSuccess: (data) => {
      setForm((prev) => ({
        ...prev,
        ...data,
        prePopulated: true,
      }));
      toast({
        title: "FRIA Pre-populated",
        description: "Narratives imported from AIIA and DPIA records.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Pre-population failed",
        description: error.message || "Could not fetch narratives.",
        variant: "destructive",
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) {
        return apiRequest("PATCH", `/api/jurisdictional/eu-fria/${existing.id}`, data);
      }
      return apiRequest("POST", "/api/jurisdictional/eu-fria", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jurisdictional/eu-fria"] });
      toast({ title: isEdit ? "Assessment updated" : "Assessment created" });
      onClose();
    },
  });

  const handlePrePopulate = () => {
    if (!form.aiiaId && !form.dpiaId) {
      toast({
        title: "Selection required",
        description: "Please select an AIIA or DPIA record to pre-populate from.",
        variant: "destructive",
      });
      return;
    }
    prePopulateMutation.mutate({
      aiiaId: form.aiiaId || undefined,
      dpiaId: form.dpiaId || undefined,
    });
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-blue-600" />
            {isEdit ? "Edit EU FRIA" : "New Fundamental Rights Impact Assessment"}
          </SheetTitle>
          <SheetDescription>
            EU AI Act Article 27 mandatory assessment for high-risk AI deployers.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 pb-20">
          {!isEdit && (
            <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-primary" />
                Narrative Engine
              </div>
              <p className="text-xs text-muted-foreground">
                Select existing assessments to pre-populate this FRIA.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase text-muted-foreground">Source AIIA</Label>
                  <Select
                    value={form.aiiaId || ""}
                    onValueChange={(v) => setForm({ ...form, aiiaId: v })}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Select AIIA..." />
                    </SelectTrigger>
                    <SelectContent>
                      {aiias.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] uppercase text-muted-foreground">Source DPIA</Label>
                  <Select
                    value={form.dpiaId || ""}
                    onValueChange={(v) => setForm({ ...form, dpiaId: v })}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Select DPIA..." />
                    </SelectTrigger>
                    <SelectContent>
                      {dpias.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.projectName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="w-full text-xs"
                onClick={handlePrePopulate}
                disabled={prePopulateMutation.isPending}
              >
                {prePopulateMutation.isPending ? (
                  <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3 mr-2" />
                )}
                Pre-populate Narratives
              </Button>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <FileText className="h-3.5 w-3.5" />
              <span>Assessment Details</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Project / System Name</Label>
                <Input
                  value={form.projectName || ""}
                  onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                  placeholder="Internal name for the assessment..."
                />
              </div>

              <div className="space-y-1.5">
                <Label>Processing Description & Use Context (Art. 27.1.a-b)</Label>
                <Textarea
                  value={form.processingDescription || ""}
                  onChange={(e) => setForm({ ...form, processingDescription: e.target.value })}
                  placeholder="Describe the system's intended purpose and context of use..."
                  rows={4}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Affected Stakeholder Categories (Art. 27.1.c)</Label>
                <Textarea
                  value={
                    typeof form.stakeholderImpacts === "string"
                      ? form.stakeholderImpacts
                      : JSON.stringify(form.stakeholderImpacts || {})
                  }
                  onChange={(e) => setForm({ ...form, stakeholderImpacts: e.target.value as any })}
                  placeholder="Identify categories of persons likely to be affected..."
                  rows={3}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Fundamental Rights Impact</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Likely Impact on Fundamental Rights (Art. 27.1.d)</Label>
                <Textarea
                  value={
                    typeof form.rightsImpacts === "string"
                      ? form.rightsImpacts
                      : JSON.stringify(form.rightsImpacts || {})
                  }
                  onChange={(e) => setForm({ ...form, rightsImpacts: e.target.value as any })}
                  placeholder="Assess impacts on privacy, non-discrimination, freedom of expression..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Environmental Impact</Label>
                  <Input
                    value={form.environmentalImpact || ""}
                    onChange={(e) => setForm({ ...form, environmentalImpact: e.target.value })}
                    placeholder="Energy/resources..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Democracy Impact</Label>
                  <Input
                    value={form.democracyImpact || ""}
                    onChange={(e) => setForm({ ...form, democracyImpact: e.target.value })}
                    placeholder="Public discourse..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Rule of Law Impact</Label>
                  <Input
                    value={form.ruleOfLawImpact || ""}
                    onChange={(e) => setForm({ ...form, ruleOfLawImpact: e.target.value })}
                    placeholder="Access to justice..."
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              <span>Governance & Oversight</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Mitigation & Human Oversight Measures (Art. 27.1.e-f)</Label>
                <Textarea
                  value={form.mitigationMeasures || ""}
                  onChange={(e) => setForm({ ...form, mitigationMeasures: e.target.value })}
                  placeholder="Human controls, post-market monitoring, and redress mechanisms..."
                  rows={4}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-border">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status || "draft"}
                onValueChange={(v) => setForm({ ...form, status: v as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">DRAFT</SelectItem>
                  <SelectItem value="in_review">IN REVIEW</SelectItem>
                  <SelectItem value="approved">APPROVED</SelectItem>
                  <SelectItem value="rejected">REJECTED</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 bg-background border-t border-border flex gap-3">
          <Button
            className="flex-1"
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            <Save className="h-4 w-4 mr-2" />
            {isEdit ? "Update Assessment" : "Create Assessment"}
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
