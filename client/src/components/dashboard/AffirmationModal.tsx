import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle, ShieldAlert, Fingerprint, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const REQUIRED_AFFIRMATION =
  "I accept full liability for the security gaps created by this action.";

interface AffirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  moduleName: string;
}

export function AffirmationModal({ open, onClose, onConfirm, moduleName }: AffirmationModalProps) {
  const [typedAffirmation, setTypedAffirmation] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [step, setStep] = useState(1);
  const { toast } = useToast();

  const handleConfirm = () => {
    if (typedAffirmation !== REQUIRED_AFFIRMATION) {
      toast({
        title: "Affirmation Mismatch",
        description: "You must type the exact affirmation phrase to proceed.",
        variant: "destructive",
      });
      return;
    }

    if (mfaCode.length !== 6) {
      toast({
        title: "Invalid MFA",
        description: "Please enter a valid 6-digit MFA code.",
        variant: "destructive",
      });
      return;
    }

    onConfirm();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md border-destructive/50 shadow-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2 text-destructive mb-2">
            <ShieldAlert className="w-6 h-6" />
            <DialogTitle className="text-xl">Liability Transfer Affirmation</DialogTitle>
          </div>
          <DialogDescription className="text-foreground font-semibold">
            You are attempting to deactivate{" "}
            <span className="text-destructive">[{moduleName}]</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="bg-destructive/10 p-4 rounded-lg border border-destructive/20 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
            <p className="text-xs text-destructive-foreground leading-relaxed">
              <strong>Griot Warning:</strong> This is a critical pillar of your integrity. By
              proceeding, you are knowingly creating a gap in your record. In 24 hours, the
              associated controls will drift into Epistemic Zero (Expired).
            </p>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-bold">Step 1: Sovereign Affirmation</Label>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
              Type the phrase below exactly:
            </p>
            <div className="p-2 bg-muted rounded border border-border italic text-xs select-none">
              {REQUIRED_AFFIRMATION}
            </div>
            <Input
              value={typedAffirmation}
              onChange={(e) => setTypedAffirmation(e.target.value)}
              placeholder="Type affirmation here..."
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-bold">Step 2: Multi-Factor Authentication</Label>
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                <Input
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className="pl-10 tracking-[0.5em] font-mono text-center"
                />
              </div>
              <Button variant="outline" size="sm" className="shrink-0">
                Resend Code
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="ghost" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            className="flex-1 font-bold shadow-lg shadow-destructive/20"
            disabled={typedAffirmation !== REQUIRED_AFFIRMATION || mfaCode.length !== 6}
            data-testid="button-confirm-liability-transfer"
          >
            Confirm Deactivation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
