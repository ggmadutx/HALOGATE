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
import { Sparkles, Loader2, Save, Building2, FileText, CheckCircle2 } from "lucide-react";
import type { TexasTraigaReport, AiImpactAssessment } from "@shared/schema";

interface TexasTraigaSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: TexasTraigaReport | null;
  aiias: AiImpactAssessment[];
}

export default function TexasTraigaSheet({
  open,
  onClose,
  existing,
  aiias,
}: TexasTraigaSheetProps) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState<Partial<TexasTraigaReport>>({
    aiiaId: "",
    projectName: "",
    processingDescription: "",
    riskAnalysis: "",
    impactAssessment: "",
    mitigationMeasures: "",
    status: "draft",
  });

  useEffect(() => {
    if (existing) {
      setForm(existing);
    } else {
      setForm({
        aiiaId: "",
        projectName: "",
        processingDescription: "",
        riskAnalysis: "",
        impactAssessment: "",
        mitigationMeasures: "",
        status: "draft",
      });
    }
  }, [existing, open]);

  const prePopulateMutation = useMutation({
    mutationFn: async (params: { aiiaId: string }) => {
      const res = await apiRequest("POST", "/api/jurisdictional/texas-traiga/pre-populate", params);
      return res.json();
    },
    onSuccess: (data) => {
      setForm((prev) => ({
        ...prev,
        ...data,
      }));
      toast({
        title: "TRAIGA Pre-populated",
        description: "Narratives imported from AIIA record.",
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) {
        return apiRequest("PATCH", `/api/jurisdictional/texas-traiga/${existing.id}`, data);
      }
      return apiRequest("POST", "/api/jurisdictional/texas-traiga", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jurisdictional/texas-traiga"] });
      toast({ title: isEdit ? "Report updated" : "Report created" });
      onClose();
    },
  });

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2 text-orange-700">
            <Building2 className="h-5 w-5" />
            {isEdit ? "Edit TRAIGA Report" : "New Texas TRAIGA Report"}
          </SheetTitle>
          <SheetDescription>
            Texas Gov. Code 2054.603 compliance reporting for AI systems.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 pb-20">
          {!isEdit && (
            <div className="p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-lg space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-orange-800 dark:text-orange-300">
                <Sparkles className="h-4 w-4" />
                AIIA Synchronization
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Select Source AIIA</Label>
                <div className="flex gap-2">
                  <Select
                    value={form.aiiaId || ""}
                    onValueChange={(v) => setForm({ ...form, aiiaId: v })}
                  >
                    <SelectTrigger className="flex-1">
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
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      form.aiiaId && prePopulateMutation.mutate({ aiiaId: form.aiiaId })
                    }
                    disabled={!form.aiiaId || prePopulateMutation.isPending}
                  >
                    {prePopulateMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <FileText className="h-3.5 w-3.5" />
              <span>Project Context</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>AI Project Name</Label>
                <Input
                  value={form.projectName || ""}
                  onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                  placeholder="e.g. Automated Claims Processing System"
                />
              </div>

              <div className="space-y-1.5">
                <Label>Description of Processing Operations</Label>
                <Textarea
                  value={form.processingDescription || ""}
                  onChange={(e) => setForm({ ...form, processingDescription: e.target.value })}
                  placeholder="Describe the nature and scope of AI processing..."
                  rows={3}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Governance & Impact</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Risk Analysis (Bias & Accuracy)</Label>
                <Textarea
                  value={form.riskAnalysis || ""}
                  onChange={(e) => setForm({ ...form, riskAnalysis: e.target.value })}
                  placeholder="Identify potential risks to accuracy and bias..."
                  rows={2}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Impact Assessment (Public & Agency)</Label>
                <Textarea
                  value={form.impactAssessment || ""}
                  onChange={(e) => setForm({ ...form, impactAssessment: e.target.value })}
                  placeholder="Assess the impact on the agency and the public..."
                  rows={2}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Mitigation & Oversight Measures</Label>
                <Textarea
                  value={form.mitigationMeasures || ""}
                  onChange={(e) => setForm({ ...form, mitigationMeasures: e.target.value })}
                  placeholder="Describe human-in-the-loop and technical controls..."
                  rows={2}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 bg-background border-t border-border flex gap-3">
          <Button
            className="flex-1 bg-orange-600 hover:bg-orange-700"
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            <Save className="h-4 w-4 mr-2" />
            {isEdit ? "Update Report" : "Create Report"}
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
