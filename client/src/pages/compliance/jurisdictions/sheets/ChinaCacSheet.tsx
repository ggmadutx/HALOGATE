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
import { Save, Loader2, Lock } from "lucide-react";
import type { ChinaCacAssessment } from "@shared/schema";

interface ChinaCacSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: ChinaCacAssessment | null;
}

export default function ChinaCacSheet({ open, onClose, existing }: ChinaCacSheetProps) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState<Partial<ChinaCacAssessment>>({
    projectName: "",
    dataType: "",
    dataQuantity: "",
    recipientName: "",
    securityMeasures: "",
    status: "draft",
  });

  useEffect(() => {
    if (existing) setForm(existing);
    else
      setForm({
        projectName: "",
        dataType: "",
        dataQuantity: "",
        recipientName: "",
        securityMeasures: "",
        status: "draft",
      });
  }, [existing, open]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) return apiRequest("PATCH", `/api/jurisdictional/china-cac/${existing.id}`, data);
      return apiRequest("POST", "/api/jurisdictional/china-cac", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jurisdictional/china-cac"] });
      toast({ title: isEdit ? "Assessment updated" : "Assessment created" });
      onClose();
    },
  });

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-red-600" />
            China CAC Security Assessment
          </SheetTitle>
          <SheetDescription>PIPL and Data Security Law compliance filing.</SheetDescription>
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
            <Label>Data Type (Important/Sensitive/General)</Label>
            <Input
              value={form.dataType || ""}
              onChange={(e) => setForm({ ...form, dataType: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Data Quantity (Number of records)</Label>
            <Input
              value={form.dataQuantity || ""}
              onChange={(e) => setForm({ ...form, dataQuantity: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Foreign Recipient Name</Label>
            <Input
              value={form.recipientName || ""}
              onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Technical & Organizational Security Measures</Label>
            <Textarea
              value={form.securityMeasures || ""}
              onChange={(e) => setForm({ ...form, securityMeasures: e.target.value })}
              rows={4}
            />
          </div>
          <Button
            className="w-full mt-6 bg-red-600 hover:bg-red-700"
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
