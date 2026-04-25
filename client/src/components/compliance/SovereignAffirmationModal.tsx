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
import { Shield, AlertTriangle, Scale } from "lucide-react";

interface SovereignAffirmationModalProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  moduleName: string;
}

export function SovereignAffirmationModal({
  open,
  onConfirm,
  onCancel,
  moduleName,
}: SovereignAffirmationModalProps) {
  const [affirmed, setAffirmed] = useState(false);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="sm:max-w-[500px] border-emerald-500/20 bg-[#0a0a0b] text-zinc-100">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <Shield className="w-6 h-6 text-emerald-400" />
            </div>
            <DialogTitle className="text-xl font-semibold tracking-tight text-emerald-400">
              Accountability affirmation
            </DialogTitle>
          </div>
          <DialogDescription className="text-zinc-400 text-sm leading-relaxed">
            You're about to access{" "}
            <span className="text-emerald-400 font-medium">{moduleName}</span>, a high-impact
            compliance control. Access to systemic risk controls requires you to affirm
            accountability for any changes you make.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/10 space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
              <p className="text-xs text-zinc-300 leading-relaxed uppercase tracking-wider font-semibold">
                Epistemic Decay Warning
              </p>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Compliance scores and infrastructure attestations are subject to 24-hour epistemic
              decay. Stale data must not be used for final liability decisions without
              re-verification.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-zinc-900/50 border border-zinc-800 space-y-4">
            <div className="flex items-start gap-3">
              <Scale className="w-5 h-5 text-zinc-400 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-zinc-200">Legal Affirmation</p>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  By proceeding, I acknowledge that Griot (The Living Archive) serves as the system
                  of record. Every action taken within this module is logged with tamper-proof
                  cryptographic proofs.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <Checkbox
                id="affirmation"
                checked={affirmed}
                onCheckedChange={(checked) => setAffirmed(checked as boolean)}
                className="border-emerald-500/50 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-black"
              />
              <label
                htmlFor="affirmation"
                className="text-xs font-medium leading-none text-zinc-300 cursor-pointer select-none"
              >
                I accept the terms of high-impact control use.
              </label>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="ghost"
            onClick={onCancel}
            className="text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
          >
            Decline Access
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!affirmed}
            className="bg-emerald-500 text-black hover:bg-emerald-400 font-semibold"
          >
            Authorize Entry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
