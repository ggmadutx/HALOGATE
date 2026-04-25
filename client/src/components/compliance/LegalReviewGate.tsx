import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, AlertTriangle, Scale, Mail, User, Briefcase, FileText } from "lucide-react";
import { REGULATORY_DISCLAIMERS, getDisclaimer } from "@/lib/regulatoryDisclaimers";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface LegalReviewGateProps {
  open: boolean;
  assessmentType: string;
  assessmentId: string;
  assessmentName?: string;
  tier?: string;
  onConfirm: (attestationId: string) => void;
  onClose: () => void;
}

export function LegalReviewGate({
  open,
  assessmentType,
  assessmentId,
  assessmentName,
  tier: providedTier,
  onConfirm,
  onClose,
}: LegalReviewGateProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [affirmed, setAffirmed] = useState(false);
  const [formData, setFormData] = useState({
    legalCounselName: "",
    legalCounselEmail: "",
    legalCounselRole: "",
  });

  const disclaimer = getDisclaimer(assessmentType);

  const isFormValid =
    affirmed &&
    formData.legalCounselName.trim() !== "" &&
    formData.legalCounselEmail.trim().includes("@") &&
    formData.legalCounselRole.trim() !== "";

  const handleConfirm = async () => {
    if (!isFormValid) return;

    setLoading(true);
    try {
      const res = await apiRequest("POST", "/api/compliance/export-attestation", {
        assessmentType,
        assessmentId,
        tier: disclaimer.tier,
        legalCounselName: formData.legalCounselName,
        legalCounselEmail: formData.legalCounselEmail,
        legalCounselRole: formData.legalCounselRole,
        disclaimerVersion: disclaimer.version,
        fullDisclaimerText: disclaimer.fullText,
        attestationStatement: disclaimer.attestationStatement,
      });

      const data = await res.json();

      toast({
        title: "Legal Attestation Recorded",
        description: `Export authorized under Tier ${disclaimer.tier} requirements.`,
      });

      onConfirm(data.id);
    } catch (error) {
      console.error("Export attestation failed:", error);
      toast({
        title: "Authorization Failed",
        description: "Failed to record legal attestation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !loading && onClose()}>
      <DialogContent className="sm:max-w-[650px] border-amber-500/20 bg-[#0a0a0b] text-zinc-100 p-0 overflow-hidden">
        <div className="flex flex-col h-[85vh] max-h-[800px]">
          {/* Header */}
          <div className="p-6 border-b border-zinc-800">
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`p-2 rounded-full ${disclaimer.tier === "A+" || disclaimer.tier === "A" ? "bg-amber-500/10 border-amber-500/20" : "bg-blue-500/10 border-blue-500/20"} border`}
              >
                <Shield
                  className={`w-6 h-6 ${disclaimer.tier === "A+" || disclaimer.tier === "A" ? "text-amber-400" : "text-blue-400"}`}
                />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold tracking-tight">
                  Legal Review Gate{" "}
                  <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-400 uppercase font-mono">
                    Tier {disclaimer.tier}
                  </span>
                </DialogTitle>
                <p className="text-xs text-zinc-500 font-mono mt-0.5">{disclaimer.version}</p>
              </div>
            </div>
            <DialogDescription className="text-zinc-400 text-sm">
              {disclaimer.summary}
            </DialogDescription>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden flex flex-col">
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                {/* Full Disclaimer Section */}
                <div className="p-5 rounded-lg bg-zinc-900/50 border border-zinc-800 space-y-4">
                  <div className="flex items-center gap-2 text-amber-400 mb-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">
                      Legal Disclosure & Terms
                    </span>
                  </div>
                  <div className="text-xs text-zinc-400 leading-relaxed whitespace-pre-line font-serif italic border-l-2 border-zinc-800 pl-4 py-1">
                    {disclaimer.fullText}
                  </div>
                </div>

                {/* Form Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Scale className="w-4 h-4 text-emerald-400" />
                    Qualified Legal Counsel Attestation
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="counselName"
                        className="text-xs text-zinc-500 uppercase tracking-tighter"
                      >
                        Full Legal Name
                      </Label>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 w-4 h-4 text-zinc-600" />
                        <Input
                          id="counselName"
                          placeholder="John Doe, Esq."
                          className="pl-9 bg-zinc-900/50 border-zinc-800 h-9 text-sm focus:border-emerald-500/50"
                          value={formData.legalCounselName}
                          onChange={(e) =>
                            setFormData((f) => ({ ...f, legalCounselName: e.target.value }))
                          }
                          disabled={loading}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="counselEmail"
                        className="text-xs text-zinc-500 uppercase tracking-tighter"
                      >
                        Professional Email
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-600" />
                        <Input
                          id="counselEmail"
                          type="email"
                          placeholder="j.doe@company.com"
                          className="pl-9 bg-zinc-900/50 border-zinc-800 h-9 text-sm focus:border-emerald-500/50"
                          value={formData.legalCounselEmail}
                          onChange={(e) =>
                            setFormData((f) => ({ ...f, legalCounselEmail: e.target.value }))
                          }
                          disabled={loading}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="counselRole"
                      className="text-xs text-zinc-500 uppercase tracking-tighter"
                    >
                      Legal Capacity / Role
                    </Label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-2.5 w-4 h-4 text-zinc-600" />
                      <Input
                        id="counselRole"
                        placeholder="General Counsel / External Privacy Counsel"
                        className="pl-9 bg-zinc-900/50 border-zinc-800 h-9 text-sm focus:border-emerald-500/50"
                        value={formData.legalCounselRole}
                        onChange={(e) =>
                          setFormData((f) => ({ ...f, legalCounselRole: e.target.value }))
                        }
                        disabled={loading}
                      />
                    </div>
                  </div>
                </div>

                {/* Final Affirmation */}
                <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/10 space-y-4">
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="legal-affirmation"
                      checked={affirmed}
                      onCheckedChange={(checked) => setAffirmed(checked as boolean)}
                      className="mt-0.5 border-emerald-500/50 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-black"
                      disabled={loading}
                    />
                    <label
                      htmlFor="legal-affirmation"
                      className="text-xs font-medium leading-relaxed text-zinc-300 cursor-pointer select-none"
                    >
                      {disclaimer.attestationStatement}
                    </label>
                  </div>
                  <p className="text-[10px] text-zinc-500 italic ml-7">
                    Exporting this document without valid legal review may be considered a material
                    breach of terms and carry regulatory liability.
                  </p>
                </div>
              </div>
            </ScrollArea>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-zinc-800 bg-zinc-900/20 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-zinc-500" />
              <span className="text-[10px] text-zinc-500 font-mono uppercase">
                Assessment ID: {assessmentId.substring(0, 8)}...
              </span>
            </div>
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={onClose}
                disabled={loading}
                className="text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 text-xs h-9"
              >
                Abort Export
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={!isFormValid || loading}
                className={`${disclaimer.tier === "A+" || disclaimer.tier === "A" ? "bg-amber-500 hover:bg-amber-400" : "bg-emerald-500 hover:bg-emerald-400"} text-black font-bold text-xs h-9 shadow-[0_0_15px_rgba(245,158,11,0.2)]`}
              >
                {loading ? "Recording Attestation..." : "Sign & Authorize Export"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
