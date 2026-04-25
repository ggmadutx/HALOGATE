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
import { Save, Loader2, ShieldCheck } from "lucide-react";
import type { TexasTcdpaAssessment } from "@shared/schema";

interface TexasTcdpaSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: TexasTcdpaAssessment | null;
}

export default function TexasTcdpaSheet({ open, onClose, existing }: TexasTcdpaSheetProps) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState<Partial<TexasTcdpaAssessment>>({
    projectName: "",
    residentCount: 0,
    processingDescription: "",
    benefitsOfProcessing: "",
    riskToConsumerRights: "",
    deidentifiedDataHandling: "",
    mitigationMeasures: "",
    status: "draft",
  });

  useEffect(() => {
    if (existing) setForm(existing);
    else
      setForm({
        projectName: "",
        residentCount: 0,
        processingDescription: "",
        benefitsOfProcessing: "",
        riskToConsumerRights: "",
        deidentifiedDataHandling: "",
        mitigationMeasures: "",
        status: "draft",
      });
  }, [existing, open]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit)
        return apiRequest("PATCH", `/api/jurisdictional/texas-tcdpa/${existing.id}`, data);
      return apiRequest("POST", "/api/jurisdictional/texas-tcdpa", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jurisdictional/texas-tcdpa"] });
      toast({ title: isEdit ? "Assessment updated" : "Assessment created" });
      onClose();
    },
  });

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            Texas TCDPA Assessment
          </SheetTitle>
          <SheetDescription>Texas Data Privacy and Security Act compliance.</SheetDescription>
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
            <Label>Texas Resident Count</Label>
            <Input
              type="number"
              value={form.residentCount || 0}
              onChange={(e) => setForm({ ...form, residentCount: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description of Processing</Label>
            <Textarea
              value={form.processingDescription || ""}
              onChange={(e) => setForm({ ...form, processingDescription: e.target.value })}
              rows={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Benefits of Processing</Label>
            <Textarea
              value={form.benefitsOfProcessing || ""}
              onChange={(e) => setForm({ ...form, benefitsOfProcessing: e.target.value })}
              rows={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Risk to Consumer Rights</Label>
            <Textarea
              value={form.riskToConsumerRights || ""}
              onChange={(e) => setForm({ ...form, riskToConsumerRights: e.target.value })}
              rows={2}
            />
          </div>
          <div className="space-y-1.5">
            <Label>De-identified Data Handling</Label>
            <Textarea
              value={form.deidentifiedDataHandling || ""}
              onChange={(e) => setForm({ ...form, deidentifiedDataHandling: e.target.value })}
              rows={2}
            />
          </div>
          <Button
            className="w-full mt-6"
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
