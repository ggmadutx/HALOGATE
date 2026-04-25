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
import { useToast } from "@/hooks/use-toast";
import { Save, Loader2, Landmark } from "lucide-react";
import type { SaudiPdplAssessment } from "@shared/schema";

interface SaudiPdplSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: SaudiPdplAssessment | null;
}

export default function SaudiPdplSheet({ open, onClose, existing }: SaudiPdplSheetProps) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState<Partial<SaudiPdplAssessment>>({
    projectName: "",
    aiSystemType: "",
    dataClassification: "",
    processingPurposeAr: "",
    processingPurposeEn: "",
    legalBasis: "",
    status: "draft",
  });

  useEffect(() => {
    if (existing) setForm(existing);
    else
      setForm({
        projectName: "",
        aiSystemType: "",
        dataClassification: "",
        processingPurposeAr: "",
        processingPurposeEn: "",
        legalBasis: "",
        status: "draft",
      });
  }, [existing, open]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) return apiRequest("PATCH", `/api/jurisdictional/saudi-pdpl/${existing.id}`, data);
      return apiRequest("POST", "/api/jurisdictional/saudi-pdpl", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jurisdictional/saudi-pdpl"] });
      toast({ title: isEdit ? "Assessment updated" : "Assessment created" });
      onClose();
    },
  });

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-emerald-600" />
            Saudi PDPL Assessment
          </SheetTitle>
          <SheetDescription>SDAIA Personal Data Protection Law compliance.</SheetDescription>
        </SheetHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Project Name</Label>
            <Input
              value={form.projectName || ""}
              onChange={(e) => setForm({ ...form, projectName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>AI System Type</Label>
            <Input
              value={form.aiSystemType || ""}
              onChange={(e) => setForm({ ...form, aiSystemType: e.target.value })}
              placeholder="e.g. Generative AI, Predictive"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Purpose (English)</Label>
            <Textarea
              value={form.processingPurposeEn || ""}
              onChange={(e) => setForm({ ...form, processingPurposeEn: e.target.value })}
              rows={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-right block">الغرض من المعالجة (Arabic)</Label>
            <Textarea
              dir="rtl"
              value={form.processingPurposeAr || ""}
              onChange={(e) => setForm({ ...form, processingPurposeAr: e.target.value })}
              rows={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Legal Basis (Art. 6 PDPL)</Label>
            <Input
              value={form.legalBasis || ""}
              onChange={(e) => setForm({ ...form, legalBasis: e.target.value })}
            />
          </div>
          <Button
            className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700"
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save Assessment
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
