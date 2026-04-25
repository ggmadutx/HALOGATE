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
import { Save, Loader2, Globe } from "lucide-react";
import type { NdpaDtiaAssessment } from "@shared/schema";

interface NdpaDtiaSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: NdpaDtiaAssessment | null;
}

export default function NdpaDtiaSheet({ open, onClose, existing }: NdpaDtiaSheetProps) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState<Partial<NdpaDtiaAssessment>>({
    projectName: "",
    destinationCountry: "",
    dataCategories: "",
    transferMechanism: "",
    impactOnDataSubjects: "",
    mitigationMeasures: "",
    status: "draft",
  });

  useEffect(() => {
    if (existing) setForm(existing);
    else
      setForm({
        projectName: "",
        destinationCountry: "",
        dataCategories: "",
        transferMechanism: "",
        impactOnDataSubjects: "",
        mitigationMeasures: "",
        status: "draft",
      });
  }, [existing, open]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) return apiRequest("PATCH", `/api/jurisdictional/ndpa-dtia/${existing.id}`, data);
      return apiRequest("POST", "/api/jurisdictional/ndpa-dtia", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jurisdictional/ndpa-dtia"] });
      toast({ title: isEdit ? "DTIA updated" : "DTIA created" });
      onClose();
    },
  });

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-green-600" />
            Nigeria NDPA DTIA
          </SheetTitle>
          <SheetDescription>
            Data Transfer Impact Assessment for cross-border transfers.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Project / System Name</Label>
            <Input
              value={form.projectName || ""}
              onChange={(e) => setForm({ ...form, projectName: e.target.value })}
              placeholder="e.g. Lagos Customer Cloud Transfer"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Destination Country</Label>
            <Input
              value={form.destinationCountry || ""}
              onChange={(e) => setForm({ ...form, destinationCountry: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Transfer Mechanism (SCCs, BCRs, etc.)</Label>
            <Input
              value={form.transferMechanism || ""}
              onChange={(e) => setForm({ ...form, transferMechanism: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Impact Assessment</Label>
            <Textarea
              value={form.impactOnDataSubjects || ""}
              onChange={(e) => setForm({ ...form, impactOnDataSubjects: e.target.value })}
              rows={3}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mitigation Measures</Label>
            <Textarea
              value={form.mitigationMeasures || ""}
              onChange={(e) => setForm({ ...form, mitigationMeasures: e.target.value })}
              rows={3}
            />
          </div>
          <Button
            className="w-full mt-6 bg-green-600 hover:bg-green-700"
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save DTIA
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
