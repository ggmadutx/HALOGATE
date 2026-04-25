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
import { Save, Loader2, Globe, ExternalLink, ShieldCheck, FileCheck, Landmark } from "lucide-react";
import type { NdpaComplianceAuditReturn } from "@shared/schema";

interface NdpaCarSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: NdpaComplianceAuditReturn | null;
}

export default function NdpaCarSheet({ open, onClose, existing }: NdpaCarSheetProps) {
  const { toast } = useToast();
  const isEdit = !!existing;

  const [form, setForm] = useState<Partial<NdpaComplianceAuditReturn>>({
    auditYear: new Date().getFullYear().toString(),
    scopeOfAudit: "",
    summaryOfFindings: "",
    remediationPlan: "",
    dpcoName: "",
    dpcoLicenseNumber: "",
    dpcoSignature: "",
    status: "draft",
  });

  useEffect(() => {
    if (existing) {
      setForm(existing);
    } else {
      setForm({
        auditYear: new Date().getFullYear().toString(),
        scopeOfAudit: "",
        summaryOfFindings: "",
        remediationPlan: "",
        dpcoName: "",
        dpcoLicenseNumber: "",
        dpcoSignature: "",
        status: "draft",
      });
    }
  }, [existing, open]);

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const year = parseInt(data.auditYear);
      const payload = {
        ...data,
        auditPeriodStart: new Date(year, 0, 1),
        auditPeriodEnd: new Date(year, 11, 31),
      };
      if (isEdit) {
        return apiRequest("PATCH", `/api/jurisdictional/ndpa-car/${existing.id}`, payload);
      }
      return apiRequest("POST", "/api/jurisdictional/ndpa-car", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jurisdictional/ndpa-car"] });
      toast({ title: isEdit ? "Audit Return updated" : "Audit Return created" });
      onClose();
    },
  });

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl overflow-y-auto" side="right">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2 text-green-700">
            <Landmark className="h-5 w-5" />
            {isEdit ? "Edit NDPA CAR" : "New Compliance Audit Return"}
          </SheetTitle>
          <SheetDescription>
            Annual audit filing required under the Nigeria Data Protection Act (NDPA).
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 pb-20">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Audit Year</Label>
              <Input
                value={form.auditYear || ""}
                onChange={(e) => setForm({ ...form, auditYear: e.target.value })}
                placeholder="e.g. 2024"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status || "draft"}
                onValueChange={(v) => setForm({ ...form, status: v as any })}
                disabled={isEdit && (form.status === "dpco_signed" || form.status === "approved")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">DRAFT</SelectItem>
                  <SelectItem value="dpco_review">SENT TO DPCO</SelectItem>
                  {isEdit && <SelectItem value="dpco_signed">DPCO SIGNED</SelectItem>}
                  {isEdit && <SelectItem value="approved">APPROVED BY NDPC</SelectItem>}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="p-4 bg-muted/30 border border-border rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Globe className="h-4 w-4 text-blue-600" />
                Licensed DPCO Information
              </div>
              <a
                href="https://ndpc.gov.ng"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] text-blue-600 hover:underline flex items-center gap-1"
              >
                Verify on ndpc.gov.ng <ExternalLink className="h-2.5 w-2.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">DPCO Name</Label>
                <Input
                  value={form.dpcoName || ""}
                  onChange={(e) => setForm({ ...form, dpcoName: e.target.value })}
                  placeholder="e.g. Tax & Tech Advisory"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">License Number</Label>
                <Input
                  value={form.dpcoLicenseNumber || ""}
                  onChange={(e) => setForm({ ...form, dpcoLicenseNumber: e.target.value })}
                  placeholder="NDPC/DPCO/..."
                />
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              <strong>Note:</strong> All Compliance Audit Returns must be filed through a Licensed
              DPCO. The DPCO will review your narratives and provide a cryptographic signature.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <FileCheck className="h-3.5 w-3.5" />
              <span>Audit Narratives</span>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Scope of Audit</Label>
                <Textarea
                  value={form.scopeOfAudit || ""}
                  onChange={(e) => setForm({ ...form, scopeOfAudit: e.target.value })}
                  placeholder="Describe the business units and processes covered..."
                  rows={2}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Summary of Findings</Label>
                <Textarea
                  value={form.summaryOfFindings || ""}
                  onChange={(e) => setForm({ ...form, summaryOfFindings: e.target.value })}
                  placeholder="Summarize compliance levels observed during audit..."
                  rows={4}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Remediation Plan</Label>
                <Textarea
                  value={form.remediationPlan || ""}
                  onChange={(e) => setForm({ ...form, remediationPlan: e.target.value })}
                  placeholder="Detail steps to address identified gaps..."
                  rows={3}
                />
              </div>
            </div>
          </div>

          {form.status === "dpco_review" && !form.dpcoSignature && (
            <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
                <ShieldCheck className="h-4 w-4" />
                Pending DPCO Signature
              </div>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                The DPCO must sign this return before it can be submitted to the NDPC.
              </p>
              <div className="mt-3 space-y-1.5">
                <Label className="text-xs">DPCO Digital Signature (Input by DPCO)</Label>
                <Input
                  value={form.dpcoSignature || ""}
                  onChange={(e) => setForm({ ...form, dpcoSignature: e.target.value })}
                  placeholder="Paste DPCO token or signature hash..."
                  className="font-mono text-xs"
                />
              </div>
            </div>
          )}

          {form.dpcoSignature && (
            <div className="p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-center gap-2 text-sm font-semibold text-green-800 dark:text-green-300">
                <FileCheck className="h-4 w-4" />
                Audit Return Signed
              </div>
              <p className="text-[10px] font-mono text-green-700 dark:text-green-400 mt-1 break-all">
                SIGNATURE: {form.dpcoSignature}
              </p>
            </div>
          )}
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 bg-background border-t border-border flex gap-3">
          <Button
            className="flex-1"
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            <Save className="h-4 w-4 mr-2" />
            {isEdit ? "Update Audit Return" : "Create Audit Return"}
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
