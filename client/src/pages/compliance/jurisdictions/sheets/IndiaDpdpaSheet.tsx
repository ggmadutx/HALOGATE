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
import { Save, Loader2, Scale } from "lucide-react";
import type { IndiaDpdpaAssessment } from "@shared/schema";

interface IndiaDpdpaSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: IndiaDpdpaAssessment | null;
}

export default function IndiaDpdpaSheet({ open, onClose, existing }: IndiaDpdpaSheetProps) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState<Partial<IndiaDpdpaAssessment>>({
    projectName: "",
    fiduciaryType: "",
    consentMechanismDescription: "",
    grievanceRedressalDetails: "",
    dataProtectionOfficerDetails: "",
    status: "draft",
  });

  useEffect(() => {
    if (existing) setForm(existing);
    else
      setForm({
        projectName: "",
        fiduciaryType: "",
        consentMechanismDescription: "",
        grievanceRedressalDetails: "",
        dataProtectionOfficerDetails: "",
        status: "draft",
      });
  }, [existing, open]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit)
        return apiRequest("PATCH", `/api/jurisdictional/india-dpdpa/${existing.id}`, data);
      return apiRequest("POST", "/api/jurisdictional/india-dpdpa", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jurisdictional/india-dpdpa"] });
      toast({ title: isEdit ? "Assessment updated" : "Assessment created" });
      onClose();
    },
  });

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-orange-500" />
            India DPDPA Assessment
          </SheetTitle>
          <SheetDescription>Digital Personal Data Protection Act compliance.</SheetDescription>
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
            <Label>Fiduciary Type (SDF/General)</Label>
            <Input
              value={form.fiduciaryType || ""}
              onChange={(e) => setForm({ ...form, fiduciaryType: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Consent Mechanism Description</Label>
            <Textarea
              value={form.consentMechanismDescription || ""}
              onChange={(e) => setForm({ ...form, consentMechanismDescription: e.target.value })}
              rows={3}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Grievance Redressal Details</Label>
            <Textarea
              value={form.grievanceRedressalDetails || ""}
              onChange={(e) => setForm({ ...form, grievanceRedressalDetails: e.target.value })}
              rows={3}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Data Protection Officer (DPO) Details</Label>
            <Input
              value={form.dataProtectionOfficerDetails || ""}
              onChange={(e) => setForm({ ...form, dataProtectionOfficerDetails: e.target.value })}
            />
          </div>
          <Button
            className="w-full mt-6 bg-orange-500 hover:bg-orange-600"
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
